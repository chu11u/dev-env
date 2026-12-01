import { Router } from "express";
import rateLimit from "express-rate-limit";

const router = Router();

// Rate limiter: max 5 requests per hour per IP
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { error: "Too many requests, please try again later" },
});

// Honeypot field (hidden from users, catches bots)
const honeypotFields = ["website", "phone_number"];

// Contact data storage (in-memory for now, can be replaced with Prisma/DB)
interface ContactRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: Date;
}

const contactStore: ContactRecord[] = [];

// Helper: validate email format
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Helper: sanitize input (basic)
function sanitizeInput(input: string): string {
  return input.replace(/[<>]/g, "").trim();
}

// POST /api/contact
router.post("/contact", contactLimiter, async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Honeypot check
    for (const field of honeypotFields) {
      if (req.body[field]) {
        return res.status(400).json({
          message: "Invalid request",
        });
      }
    }

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({
        message: "שם, אימייל והודעה הם שדות חובה",
      });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "פורמט האימייל אינו תקין",
      });
    }

    // Validate lengths
    if (name.length > 100) {
      return res.status(400).json({
        message: "שם ארוך מדי",
      });
    }
    if (message.length > 2000) {
      return res.status(400).json({
        message: "הודעה ארוכה מדי",
      });
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name);
    const sanitizedEmail = sanitizeInput(email);
    const sanitizedMessage = sanitizeInput(message);
    const sanitizedPhone = phone ? sanitizeInput(phone) : undefined;

    // Create contact record
    const record: ContactRecord = {
      id: `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: sanitizedName,
      email: sanitizedEmail,
      phone: sanitizedPhone,
      message: sanitizedMessage,
      createdAt: new Date(),
    };

    // Store in memory (can be replaced with Prisma/DB)
    contactStore.push(record);

    // Optional: send email if CONTACT_TO is set
    const contactTo = process.env.CONTACT_TO;
    if (contactTo) {
      // Email sending would go here (e.g., using nodemailer)
      // For now, we just log it
      console.log(
        `[Contact Form] New lead from ${sanitizedName} (${sanitizedEmail}) to ${contactTo}`
      );
    }

    return res.status(201).json({
      message: "הודעתך התקבלה בהצלחה",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return res.status(500).json({
      message: "שגיאה בשליחת ההודעה, נסה שוב מאוחר יותר",
    });
  }
});

export default router;
