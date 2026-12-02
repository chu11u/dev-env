import { Router, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";

export function getClientIp(req: Request): string {
  const cf = req.headers["cf-connecting-ip"];
  if (typeof cf === "string" && cf.trim() !== "") {
    return cf.trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

function sha256Digest(str: string): Buffer {
  return crypto.createHash("sha256").update(str).digest();
}

const router = Router();

const SESSION_COOKIE = "admin_session";
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string | undefined {
  return process.env.SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: 24 * 60 * 60 * 1000,
  };
}

function loginRateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = getClientIp(req);
  const now = Date.now();
  let entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(ip, entry);
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    return res.status(429).json({
      error: "Too many login attempts. Please try again later.",
    });
  }
  entry.count += 1;
  next();
}

function readSessionToken(req: Request): string | undefined {
  return req.cookies?.[SESSION_COOKIE];
}

function verifyAdminToken(token: string): { role: string } | null {
  const sessionSecret = getSessionSecret();
  if (!sessionSecret) {
    return null;
  }
  try {
    const decoded = jwt.verify(token, sessionSecret) as { role: string };
    if (decoded.role !== "admin") {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/** Mounted from server.ts on /api/admin and /api/upload */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const sessionSecret = getSessionSecret();
  if (!sessionSecret) {
    console.error(
      "SESSION_SECRET or ADMIN_SESSION_SECRET environment variable is not set",
    );
    return res.status(500).json({ error: "Server configuration error" });
  }

  const token = readSessionToken(req);
  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// GET /api/auth/session — cookie-based auth check (not behind requireAuth)
router.get("/auth/session", (req: Request, res: Response) => {
  const sessionSecret = getSessionSecret();
  if (!sessionSecret) {
    return res.status(500).json({ error: "Server configuration error" });
  }

  const token = readSessionToken(req);
  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ authenticated: true, user: { role: "admin" } });
});

// POST /api/auth/login — Admin login
router.post("/auth/login", loginRateLimit, (req: Request, res: Response) => {
  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = getSessionSecret();

  if (!adminPassword) {
    console.error("ADMIN_PASSWORD environment variable is not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  if (!sessionSecret) {
    console.error(
      "SESSION_SECRET or ADMIN_SESSION_SECRET environment variable is not set",
    );
    return res.status(500).json({ error: "Server configuration error" });
  }

  const submitted =
    typeof password === "string" ? password : String(password ?? "");
  const digestsMatch = crypto.timingSafeEqual(
    sha256Digest(submitted),
    sha256Digest(adminPassword),
  );

  if (digestsMatch) {
    const token = jwt.sign({ role: "admin" }, sessionSecret, {
      algorithm: "HS256",
      expiresIn: "24h",
    });

    res.cookie(SESSION_COOKIE, token, cookieOptions());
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
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.json({ message: "Logged out successfully" });
});

export default router;