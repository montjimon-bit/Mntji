// Local development: Vite for the app plus the same /api handlers Vercel runs.
import express from 'express';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createServer } from 'vite';

const app = express();
app.use(express.json({ limit: '100kb' }));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f.startsWith('_')) return [];
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : [];
  });
}
for (const file of walk('api')) {
  const route = '/' + relative('.', file).replace(/\\/g, '/').replace(/\.ts$/, '');
  const mod = await import('./' + file.replace(/\\/g, '/'));
  app.all(route, (req, res) => mod.default(req, res));
}

const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
app.use(vite.middlewares);
app.listen(3000, () => console.log('Montaji dev server on http://localhost:3000'));
