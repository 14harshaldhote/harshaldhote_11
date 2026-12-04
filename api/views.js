// Vercel serverless function: a site-wide view counter stored in Redis (Upstash, via the
// Vercel Marketplace). GET /api/views reads the count; GET /api/views?hit=1 adds one first.
// Without the store's environment variables it answers 503 and the footer hides the counter.
const KEY = 'portfolio:views';

export default async function handler(req, res) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  res.setHeader('Cache-Control', 'no-store');
  if (!url || !token) return res.status(503).json({ error: 'counter not configured' });

  const command = req.query.hit === '1' ? 'incr' : 'get';
  try {
    const r = await fetch(`${url}/${command}/${KEY}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return res.status(502).json({ error: 'store unavailable' });
    const { result } = await r.json();
    return res.status(200).json({ views: Number(result) || 0 });
  } catch {
    return res.status(502).json({ error: 'store unavailable' });
  }
}
