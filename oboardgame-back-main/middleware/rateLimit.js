const RateLimiterMemory = require("rate-limiter-flexible/lib/RateLimiterMemory");

const getIpKey = (req) => req.ip || req.socket?.remoteAddress || "unknown";

const createRateLimiter = ({
  points,
  devPoints = points * 6,
  duration = 5 * 60,
  keyGenerator = (req) => `ip:${getIpKey(req)}`,
  message = "Trop de tentatives. Réessayez dans quelques minutes.",
}) => {
  const limiter = new RateLimiterMemory({
    points: process.env.NODE_ENV === "production" ? points : devPoints,
    duration,
  });

  return async (req, res, next) => {
    try {
      await limiter.consume(keyGenerator(req));
      return next();
    } catch (error) {
      if (error?.remainingPoints !== undefined || error?.msBeforeNext) {
        return res.status(429).json({ message });
      }
      return next(error);
    }
  };
};

const createLoginRateLimiter = () =>
  createRateLimiter({
    points: 20,
    devPoints: 100,
    keyGenerator: (req) => `login-ip:${getIpKey(req)}`,
    message: "Trop de tentatives depuis cette adresse. Réessayez plus tard.",
  });

const createEmailRateLimiter = ({
  points,
  duration = 15 * 60,
  keyGenerator,
  message = "Trop de tentatives pour cet email. Réessayez plus tard.",
}) => {
  const limiter = new RateLimiterMemory({
    points,
    duration,
  });

  return async (req, res, next) => {
    try {
      await limiter.consume(keyGenerator(req));
      return next();
    } catch (error) {
      if (error?.remainingPoints !== undefined || error?.msBeforeNext) {
        return res.status(429).json({ message });
      }
      return next(error);
    }
  };
};

const normalizeEmail = (req) =>
  String(req.body?.email || "")
    .trim()
    .toLowerCase();

const createLoginEmailRateLimiter = () =>
  createEmailRateLimiter({
    points: 5,
    duration: 15 * 60,
    keyGenerator: (req) => `login-email:${normalizeEmail(req) || getIpKey(req)}`,
    message: "Trop de tentatives de connexion pour cet email. Réessayez plus tard.",
  });

const createForgotEmailRateLimiter = () =>
  createEmailRateLimiter({
    points: 3,
    duration: 15 * 60,
    keyGenerator: (req) => `forgot-email:${normalizeEmail(req) || getIpKey(req)}`,
    message: "Trop de demandes de réinitialisation pour cet email. Réessayez plus tard.",
  });

const createRegisterEmailRateLimiter = () =>
  createEmailRateLimiter({
    points: 3,
    duration: 15 * 60,
    keyGenerator: (req) => `register-email:${normalizeEmail(req) || getIpKey(req)}`,
    message: "Trop d'inscriptions pour cet email. Réessayez plus tard.",
  });

const createSensitiveRateLimiter = () =>
  createRateLimiter({
    points: 5,
    devPoints: 30,
    message: "Trop de demandes. Réessayez dans quelques minutes.",
  });

module.exports = {
  createLoginRateLimiter,
  createLoginEmailRateLimiter,
  createEmailRateLimiter,
  createForgotEmailRateLimiter,
  createRegisterEmailRateLimiter,
  createRateLimiter,
  createSensitiveRateLimiter,
  getIpKey,
};
