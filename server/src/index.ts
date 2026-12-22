import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { apiRouter } from './routes/api.js';
import { legacyRedirectMiddleware } from './redirects.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In dev (src/) or prod (dist/), ../../ points to newwebsite/
const workspaceRoot = path.resolve(__dirname, '..', '..');

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

// Legacy .php / .asp 301 redirects
app.use(legacyRedirectMiddleware);

// Read-only JSON API
app.use('/api', apiRouter);

// Serve static audio & image directories from newwebsite/
const mediaDirs = [
  'examplesAudio',
  'examplesImages',
  'guitar',
  'guitar_chord',
  'guitar_s',
  'images',
  'piano',
  'piano_chord',
  'piano_s',
  'scales',
  'ukulele_chord',
];

for (const dir of mediaDirs) {
  const fullPath = path.join(workspaceRoot, dir);
  if (fs.existsSync(fullPath)) {
    app.use(
      `/${dir}`,
      express.static(fullPath, {
        maxAge: '7d',
      })
    );
  }
}

// Serve built React 19 SPA in production
const clientDistPath = path.join(workspaceRoot, 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath, { maxAge: '1d' }));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`Flame Tree Music server listening on http://localhost:${port}`);
});
