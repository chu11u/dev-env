import express from "express";
import cors from "cors";
import fs from "fs";
import cookieParser from "cookie-parser";
import blogRoutes from "./routes/blog";
import authRoutes, { requireAuth } from "./routes/auth";
import testimonialsRoutes from "./routes/testimonials";
import productsRoutes from "./routes/products";
import servicesRoutes from "./routes/services";
import settingsRoutes from "./routes/settings";
import uploadRoutes from "./routes/upload";
import contactRoutes from "./routes/contact";

const app = express();
const PORT = process.env.PORT || 3001;

app.disable("x-powered-by");

// CORS — allow frontend during dev and production
app.use(
  cors({
    origin: [
      "http://localhost:3006",
      "http://localhost:3000",
      "https://saritelkayam.apps.elkayam.me",
      "https://saritelkayam.com",
    ],
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

// Ensure uploads directory exists
const UPLOAD_DIR = "/app/uploads";
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Serve uploaded images with security headers
app.use("/uploads", (req, res, next) => {
  // Set security headers for all /uploads responses
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Disposition", "inline");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; sandbox"
  );
  next();
});

app.use("/uploads", express.static(UPLOAD_DIR));

// Protect admin and upload APIs before route handlers run
app.use("/api/admin", requireAuth);
app.use("/api/upload", requireAuth);

// API routes — single mount point
app.use("/api", authRoutes);
app.use("/api", blogRoutes);
app.use("/api", testimonialsRoutes);
app.use("/api", productsRoutes);
app.use("/api", servicesRoutes);
app.use("/api", settingsRoutes);
app.use("/api", uploadRoutes);
app.use("/api", contactRoutes);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});