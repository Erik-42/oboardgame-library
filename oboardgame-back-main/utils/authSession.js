const jwt = require("jsonwebtoken");
const { toSafeUser } = require("./safeUser");

const COOKIE_NAME = "token";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET est requis.");
    error.code = "JWT_SECRET_MISSING";
    throw error;
  }
  return process.env.JWT_SECRET;
};

const getCookieOptions = () => {
  const sameSite = (
    process.env.COOKIE_SAME_SITE ||
    (process.env.NODE_ENV === "production" ? "strict" : "lax")
  ).trim().toLowerCase();
  if (!["strict", "lax", "none"].includes(sameSite)) {
    throw new Error("COOKIE_SAME_SITE doit valoir strict, lax ou none.");
  }

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || sameSite === "none",
    sameSite,
    path: "/",
  };
};

const getTokenVersion = (user) =>
  user?.token_version ?? user?.dataValues?.token_version ?? 0;

const signSession = (user) =>
  jwt.sign(
    {
      user: toSafeUser(user),
      tokenVersion: getTokenVersion(user),
    },
    getJwtSecret(),
    { algorithm: "HS256", expiresIn: "7d" }
  );

const verifySession = (token) =>
  jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });

const setSessionCookie = (res, user) => {
  const token = signSession(user);
  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: SESSION_MAX_AGE_MS,
  });
  return token;
};

const clearSessionCookie = (res) => {
  res.clearCookie(COOKIE_NAME, getCookieOptions());
};

const hasValidTokenVersion = (decoded, user) =>
  Number.isInteger(decoded?.tokenVersion) &&
  decoded.tokenVersion === getTokenVersion(user);

module.exports = {
  COOKIE_NAME,
  clearSessionCookie,
  getCookieOptions,
  hasValidTokenVersion,
  setSessionCookie,
  signSession,
  verifySession,
};
