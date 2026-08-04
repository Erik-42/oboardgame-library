const cache = new Map();

const getCached = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
};

const setCached = (key, value, ttlMs = 15 * 60 * 1000) => {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
};

const clearCache = () => cache.clear();

module.exports = { getCached, setCached, clearCache };
