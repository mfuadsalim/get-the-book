const fs = require("fs");
const path = require("path");
const multer = require("multer");
const env = require("../config/env");
const HttpError = require("../utils/httpError");

const ALLOWED_MIMES = ["image/jpeg", "image/jpg", "image/png"];
const ALLOWED_EXTS = [".jpg", ".jpeg", ".png"];

function createUploadMiddleware(subFolder, docLabel) {
  const uploadDir = path.resolve(path.join(__dirname, "../../uploads", subFolder));
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
      const safeUser = (req.session?.userId || "anon").replace(/[^a-zA-Z0-9_-]/g, "");
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      cb(null, `${safeUser}-${subFolder}-${unique}${ext}`);
    },
  });

  const uploader = multer({
    storage,
    limits: { fileSize: env.maxFileSizeBytes },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();
      const mimeValid = ALLOWED_MIMES.includes(file.mimetype);
      const extValid = ALLOWED_EXTS.includes(ext);

      if (!mimeValid || !extValid) {
        return cb(
          new HttpError(
            415,
            docLabel === "KTP"
              ? "Format file harus JPG, JPEG, atau PNG. Silakan unggah foto KTP dengan format yang sesuai."
              : "Format file harus JPG, JPEG, atau PNG. Silakan unggah file dengan format yang sesuai.",
            {
              code: "UNSUPPORTED_MEDIA_TYPE",
              title: "Format file tidak didukung",
              fileMeta: { fileName: file.originalname },
            }
          )
        );
      }

      cb(null, true);
    },
  }).single("file");

  return (req, res, next) => {
    uploader(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return next(
          new HttpError(
            413,
            "Ukuran file maksimal adalah 5 MB. Silakan pilih file dengan ukuran lebih kecil.",
            {
              code: "PAYLOAD_TOO_LARGE",
              title: "Ukuran file terlalu besar",
            }
          )
        );
      }

      return next(err);
    });
  };
}

module.exports = {
  uploadKtp: createUploadMiddleware("ktp", "KTP"),
  uploadSelfieKtp: createUploadMiddleware("selfie-ktp", "SELFIE_KTP"),
};
