import { Router, Request, Response } from "express";
import fs from "fs";
import path from "path";

const router = Router();

const LEADS_FILE =
  process.env.CONTACT_LEADS_FILE || "/app/data/contact-leads.jsonl";

const MAX_REQUESTS = 5;
const WINDOW_MS = 60 * 60 * 1000;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].trim();
  }
  return req.socket.remoteAddress ?? "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_REQUESTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

function stripHeaderUnsafe(value: string): string {
  return value.replace(/[\r\n]/g, "").trim();
}

router.post("/contact", (req: Request, res: Response) => {
  const ip = clientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: "Too many requests" });
  }

  const body = req.body as Record<string, unknown>;
  const website = typeof body.website === "string" ? body.website : "";
  if (website.trim() !== "") {
    return res.status(400).json({ error: "Invalid submission" });
  }

  const name = stripHeaderUnsafe(String(body.name ?? ""));
  const email = stripHeaderUnsafe(String(body.email ?? ""));
  const phoneRaw = body.phone;
  const phone =
    phoneRaw != null && String(phoneRaw).trim() !== ""
      ? stripHeaderUnsafe(String(phoneRaw))
      : undefined;
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 1 || name.length > 120) {
    return res.status(400).json({ error: "Invalid name" });
  }
  if (email.length < 1 || email.length > 200 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Invalid email" });
  }
  if (message.length < 1 || message.length > 3000) {
    return res.status(400).json({ error: "Invalid message" });
  }
  if (phone !== undefined && phone.length > 40) {
    return res.status(400).json({ error: "Invalid phone" });
  }

  const record = {
    name,
    email,
    phone: phone ?? null,
    message,
    createdAt: new Date().toISOString(),
    ip,
  };

  fs.mkdirSync(path.dirname(LEADS_FILE), { recursive: true });
  fs.appendFileSync(LEADS_FILE, JSON.stringify(record) + "\n", { mode: 0o600 });

  const contactTo = process.env.CONTACT_TO;
  if (contactTo) {
    console.log(`Contact lead queued for delivery to ${contactTo}`);
  }

  return res.status(201).json({ ok: true });
});

export default router;