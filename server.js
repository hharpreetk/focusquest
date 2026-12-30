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

const SC_SHORT_HOSTS = new Set(['on.soundcloud.com', 'm.soundcloud.com', 'snd.click']);
const SC_ALLOWED_HOSTS = new Set(['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com', 'on.soundcloud.com', 'snd.click', 'api.soundcloud.com']);

app.get('/api/resolve-soundcloud', async (req, res) => {
  const raw = String(req.query.url || '').trim();
  let current;
  try {
    current = new URL(raw);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }
  if ((current.protocol !== 'https:' && current.protocol !== 'http:') || !SC_SHORT_HOSTS.has(current.hostname.toLowerCase())) {
    return res.status(400).json({ error: 'Only SoundCloud short links are supported' });
  }
  try {
    let target = current;
    for (let i = 0; i < 4; i++) {
      const resp = await fetch(target.href, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(5000),
      });
      const loc = resp.headers.get('location');
      if (resp.status >= 300 && resp.status < 400 && loc) {
        const nextUrl = new URL(loc, target);
        if (!SC_ALLOWED_HOSTS.has(nextUrl.hostname.toLowerCase())) break;
        target = nextUrl;
        if (target.hostname.toLowerCase() === 'soundcloud.com' || target.hostname.toLowerCase() === 'www.soundcloud.com') {
          target.search = '';
          target.hash = '';
          return res.json({ url: target.href });
        }
        continue;
      }
      break;
    }
    const finalHost = target.hostname.toLowerCase();
    if (finalHost === 'soundcloud.com' || finalHost === 'www.soundcloud.com' || finalHost === 'api.soundcloud.com') {
      target.search = '';
      target.hash = '';
      return res.json({ url: target.href });
    }
    return res.json({ url: current.href });
  } catch {
    return res.json({ url: current.href });
  }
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
  console.log(`Cadence running at http://${HOST}:${PORT}`);
});
