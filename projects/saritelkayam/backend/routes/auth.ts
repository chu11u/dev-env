import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";

const router = Router();

// Rate limiter for login attempts: 5 requests per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: { error: "Too many login attempts. Please try again later." },
});

// POST /api/auth/login — Admin login with rate limiting
router.post("/auth/login", loginLimiter, (req: Request, res: Response) => {
  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;

  if (!adminPassword) {
    console.error("ADMIN_PASSWORD environment variable is not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  if (!sessionSecret) {
    console.error("SESSION_SECRET or ADMIN_SESSION_SECRET environment variable is not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  if (password === adminPassword) {
    // Create a JWT token with expiration
    const token = jwt.sign(
      { role: "admin", exp: Math.floor(Date.now() / 1000) + 86400 }, // 24 hours
      sessionSecret,
      { algorithm: "HS256" }
    );

    // Set HttpOnly cookie for the token
    res.cookie("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    });

    res.json({
      message: "Login successful",
      user: { role: "admin" },
    });
  } else {
    res.status(401).json({ error: "Invalid password" });
  }
});

// POST /api/auth/logout — Clear session cookie
router.post("/auth/logout", (_req: Request, res: Response) => {
  res.clearCookie("admin_session", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.json({ message: "Logged out successfully" });
});

// Middleware to verify admin session
function requireAuth(req: Request, res: Response, next: Function) {
  const sessionSecret = process.env.SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;

  if (!sessionSecret) {
    console.error("SESSION_SECRET or ADMIN_SESSION_SECRET environment variable is not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  const token = req.cookies?.admin_session;

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, sessionSecret) as { role: string };
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

// Apply requireAuth to admin routes
router.use("/admin", requireAuth);

export default router;
