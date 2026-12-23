const crypto = require("crypto");

const hashResetToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

const generateResetToken = () => {
  const token = crypto.randomBytes(32).toString("hex");
  return {
    token,
    tokenHash: hashResetToken(token),
    expiration: new Date(Date.now() + 60 * 60 * 1000),
  };
};

module.exports = { generateResetToken, hashResetToken };
