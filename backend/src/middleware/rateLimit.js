const { HttpError } = require("../utils/httpError");

function createRateLimiter({ limit, windowMs, maxBuckets = 10000 }) {
  const buckets = new Map();

  return (req, _res, next) => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.expiresAt <= now) buckets.delete(key);
    }

    const key = req.ip || req.socket.remoteAddress || "unknown";
    let bucket = buckets.get(key);
    if (!bucket || bucket.expiresAt <= now) {
      if (buckets.size >= maxBuckets && !buckets.has(key)) {
        next(new HttpError(503, "RATE_LIMIT_CAPACITY", "Request capacity is temporarily limited."));
        return;
      }
      bucket = { count: 0, expiresAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      next(new HttpError(429, "RATE_LIMITED", "Too many requests. Try again later."));
      return;
    }
    next();
  };
}

module.exports = { createRateLimiter };
