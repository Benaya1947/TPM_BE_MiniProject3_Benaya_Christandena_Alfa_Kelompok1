import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const uploadDirectory = path.resolve(currentDirectory, "../../uploads/items");

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = allowedMimeTypes[file.mimetype];
    const filename = `${randomUUID()}${extension}`;

    callback(null, filename);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes[file.mimetype]) {
      return callback(new Error("Only JPG, PNG, and WebP images are allowed."));
    }

    callback(null, true);
  },
});

export function uploadItemImage(req, res, next) {
  upload.single("image")(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

        return res.status(statusCode).json({
          success: false,
          message:
            error.code === "LIMIT_FILE_SIZE"
              ? "Image size must not exceed 5 MB."
              : error.message,
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next();
  });
}
