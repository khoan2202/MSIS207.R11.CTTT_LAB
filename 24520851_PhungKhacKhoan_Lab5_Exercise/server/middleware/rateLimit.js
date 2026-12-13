// Giới hạn theo cửa sổ cố định, lưu trong bộ nhớ (đủ cho 1 tiến trình; nhiều node cần Redis — Tier 3).
export function rateLimit({ windowMs, max, keyOf }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    const key = keyOf(req);
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) hits.set(key, (entry = { count: 0, resetAt: now + windowMs }));
    entry.count += 1;
    if (entry.count <= max) return next();
    res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
    res.status(429).json({ error: "Bạn thao tác quá nhanh, thử lại sau." });
  };
}
