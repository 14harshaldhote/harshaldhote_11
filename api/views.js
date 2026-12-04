// Vercel serverless function: a site-wide view counter.
// GET /api/views reads the count; GET /api/views?hit=1 adds one first.
// Storage is whichever store is connected to the Vercel project:
//   - Neon Postgres (DATABASE_URL or POSTGRES_URL), a one-row table created on first use, or
//   - Upstash Redis (KV_REST_API_URL + KV_REST_API_TOKEN, or the UPSTASH_REDIS_REST_* pair).
// Without either it answers 503 and the footer hides the counter.
import { neon } from '@neondatabase/serverless';

const NAME = 'portfolio';

async function postgres(connectionString, hit) {
  const sql = neon(connectionString);
  await sql`CREATE TABLE IF NOT EXISTS site_views (name text PRIMARY KEY, views bigint NOT NULL DEFAULT 0)`;
  const rows = hit
    ? await sql`INSERT INTO site_views (name, views) VALUES (${NAME}, 1)
                ON CONFLICT (name) DO UPDATE SET views = site_views.views + 1 RETURNING views`
    : await sql`SELECT views FROM site_views WHERE name = ${NAME}`;
  return Number(rows[0]?.views) || 0;
}

async function redis(url, token, hit) {
  const r = await fetch(`${url}/${hit ? 'incr' : 'get'}/portfolio:views`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  const { result } = await r.json();
  return Number(result) || 0;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const hit = req.query.hit === '1';
  const pg = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  try {
    if (pg) return res.status(200).json({ views: await postgres(pg, hit) });
    if (url && token) return res.status(200).json({ views: await redis(url, token, hit) });
    return res.status(503).json({ error: 'counter not configured' });
  } catch {
    return res.status(502).json({ error: 'store unavailable' });
  }
}
