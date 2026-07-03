import express from 'express';
import cors from 'cors';
import { SOURCES, sourcesByGroup } from './sources.js';

const PORT = process.env.PORT || 3098;

const app = express();
app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static('../dist/client'));

// ─── Search ───────────────────────────────────────────────────────────
app.get('/api/sources', (_req, res) => {
  res.json(sourcesByGroup());
});

app.get('/api/search', async (req, res) => {
  const q = (req.query.q as string || '').trim();
  const sourceIds = req.query.sources as string | undefined;
  const selected = sourceIds
    ? sourceIds.split(',').map(id => SOURCES.find(s => s.id === id)).filter(Boolean) as typeof SOURCES
    : SOURCES;

  if (!q) {
    res.json({ results: [], errors: [] });
    return;
  }

  const results: any[] = [];
  const errors: string[] = [];

  await Promise.allSettled(
    selected.map(async (src) => {
      try {
        const r = await src.search(q);
        results.push(...r);
      } catch (e: any) {
        errors.push(`${src.id}: ${e.message}`);
      }
    })
  );

  results.sort((a, b) => b.seeders - a.seeders);
  res.json({ results, errors });
});

// SPA fallback
app.get('/{*path}', (_req, res) => {
  res.sendFile(new URL('../dist/client/index.html', import.meta.url).pathname);
});

// ─── Start ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🔍 torlink-search running at http://localhost:${PORT}`);
});