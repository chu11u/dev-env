import { Router, Response, Request } from "express";
import multer, { type FileFilterCallback } from "multer";
import fs from "fs";
import path from "path";
import { requireAuth } from "./auth";

const router = Router();

const UPLOAD_DIR = "/app/uploads";

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// File type detection using magic bytes
async function detectFileType(buffer: Buffer): Promise<string | null> {
  // JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47
  if (buffer.length >= 8 && 
      buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return "image/png";
  }
  // WebP: 52 49 46 46 (RIFF) + WEBP
  if (buffer.length >= 12 && 
      buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
      buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50) {
    return "image/webp";
  }
  return null;
}

// Allowed MIME types
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

// Map MIME type to extension
function getExtensionFromMimeType(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    default:
      return "";
  }
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    // Extension will be set after magic byte verification
    cb(null, `${timestamp}-${random}-pending`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb: FileFilterCallback) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1,
    parts: 5,
    fieldNestingDepth: 0,
  },
});

// POST /api/upload/image — Upload an image with magic byte verification
router.post(
  "/upload/image",
  upload.single("image"),
  async (_req: Request & { file?: Express.Multer.File }, res: Response) => {
    try {
      const file = _req.file;
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Read the uploaded file to verify magic bytes
      const filePath = path.join(UPLOAD_DIR, file.filename);
      const buffer = fs.readFileSync(filePath);
      
      // Detect actual file type from magic bytes
      const detectedType = await detectFileType(buffer);
      
      if (!detectedType || !ALLOWED_TYPES.has(detectedType)) {
        // Delete the uploaded file
        fs.unlinkSync(filePath);
        return res.status(400).json({ error: "Invalid file type. Only JPEG, PNG, and WebP are allowed" });
      }

      // Get correct extension from verified type
      const ext = getExtensionFromMimeType(detectedType);
      
      // Rename file with correct extension
      const newFilename = `${file.filename.split("-pending")[0]}${ext}`;
      fs.renameSync(filePath, path.join(UPLOAD_DIR, newFilename));
      
      // Update file reference
      file.filename = newFilename;

      res.json({ url: `/uploads/${newFilename}` });
    } catch (error) {
      console.error("POST /upload/image error:", error);
      res.status(500).json({ error: "Failed to upload image" });
    }
  },
);

// DELETE /api/upload/image/:filename — Delete an uploaded image (requires auth)
router.delete("/upload/image/:filename", requireAuth, (_req: Request, res: Response) => {
  try {
    const filename = String(_req.params.filename || "");
    if (!filename || path.basename(filename) !== filename) {
      return res.status(400).json({ error: "Invalid filename" });
    }

    const filePath = path.join(UPLOAD_DIR, filename);

    // Prevent path traversal
    if (!path.resolve(filePath).startsWith(path.resolve(UPLOAD_DIR))) {
      return res.status(400).json({ error: "Invalid filename" });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "Image not found" });
    }

    fs.unlinkSync(filePath);
    res.json({ success: true });
  } catch (error) {
    console.error("DELETE /upload/image/:filename error:", error);
    res.status(500).json({ error: "Failed to delete image" });
  }
});

// Handle multer-specific errors
router.use((err: any, _req: any, res: Response, _next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File too large. Maximum size is 5MB" });
    }
    if (
      err.code === "LIMIT_UNEXPECTED_FILE" ||
      err.code === "LIMIT_PART_COUNT" ||
      err.code === "LIMIT_FILE_COUNT"
    ) {
      return res.status(400).json({ error: "Invalid upload request" });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(400).json({ error: err.message });
  }
});

export default router;
