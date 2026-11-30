/**
 * documents.js - Document upload and extraction route.
 * POST /api/documents/extract — multipart/form-data, field name: "file"
 *
 * Uses multer with memory storage (no disk writes needed for extraction).
 * Validates: PDF, JPG, PNG only; max 10 MB.
 * Compatible with multer v2.x.
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const { extractDocument } = require('../controllers/documentController');

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// Store in memory — we only need the buffer/metadata, not to save to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Only PDF, JPG, or PNG files are accepted.'), { status: 400 }));
    }
  },
});

// Wrapper to catch multer errors synchronously (multer v2 throws synchronously in some cases)
const uploadMiddleware = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const msg = err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large. Maximum allowed size is 10 MB.'
        : err.message;
      return res.status(400).json({ message: msg });
    }
    // fileFilter rejection or other errors
    return res.status(err.status || 400).json({ message: err.message || 'File upload error.' });
  });
};

router.post('/extract', protect, uploadMiddleware, extractDocument);

module.exports = router;
