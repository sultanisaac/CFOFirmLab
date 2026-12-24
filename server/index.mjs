import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.mjs';
import { ensureSeeded, getFileStorageMode, getStorageMode } from './db.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT || 4001);

// Serve compiled SPA locally in production mode (`npm start`)
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

await ensureSeeded();

app.listen(PORT, () => {
  console.log(
    `CFOFirmLab API listening on http://localhost:${PORT} (storage: ${getStorageMode()}, files: ${getFileStorageMode()}, currency: IDR)`
  );
});
