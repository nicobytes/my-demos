import express from 'express';
import multer from 'multer';

const MAX_FILE_BYTES = 50 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      cb(new Error('Only PDF files are allowed'));
      return;
    }
    cb(null, true);
  },
});

export function uploadSingle(
  req: express.Request,
  res: express.Response,
): Promise<Express.Multer.File> {
  return new Promise((resolve, reject) => {
    upload.single('files')(req, res, (err: unknown) => {
      if (err) {
        reject(err);
        return;
      }
      if (!req.file) {
        reject(new Error('Missing PDF file. Use form field "files".'));
        return;
      }
      resolve(req.file);
    });
  });
}
