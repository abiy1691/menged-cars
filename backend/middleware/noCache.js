// Simple no-cache middleware to bypass caching issues
export const noCache = {
  cars: (req, res, next) => next(),
  medium: (req, res, next) => next(),
  long: (req, res, next) => next(),
  short: (req, res, next) => next()
};

export const cacheMiddleware = noCache;