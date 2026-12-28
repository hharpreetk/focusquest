import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const PUBLIC_FILES = new Set([
  '/index.html',
  '/app.js',
  '/manifest.json',
  '/sw.js',
  '/icon.svg',
  '/icon-maskable.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
]);

const NO_CACHE_FILES = new Set(['/', '/index.html', '/app.js', '/sw.js']);

app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res, next) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && PUBLIC_FILES.has(req.path)) {
    if (NO_CACHE_FILES.has(req.path)) {
      res.setHeader('Cache-Control', 'no-cache');
    }
    const filePath = path.join(__dirname, path.basename(req.path));
    return res.sendFile(filePath);
  }
  next();
});

app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Focus XP running at http://${HOST}:${PORT}`);
});
