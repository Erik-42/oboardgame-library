const validateEnv = require("../../utils/validateEnv");

const validProductionEnv = () => ({
  NODE_ENV: "production",
  JWT_SECRET: "x".repeat(32),
  USE_MOCK_AUTH: "false",
  PGDATABASE: "oboardgame",
  PGUSER: "oboardgame",
  PGPASSWORD: "secret",
  FRONT_URL: "https://oboardgame.example",
  EMAIL: "mail@example.com",
  MAILPASS: "secret",
  CONTACT_INBOX: "contact@example.com",
});

describe("validateEnv", () => {
  test("accepte une configuration de production complète", () => {
    expect(validateEnv(validProductionEnv())).toBe(true);
  });

  test("refuse le mock auth et les secrets faibles en production", () => {
    expect(() =>
      validateEnv({ ...validProductionEnv(), USE_MOCK_AUTH: "true", JWT_SECRET: "short" })
    ).toThrow(/Configuration invalide/);
  });

  test("demande un JWT secret même en développement", () => {
    expect(() => validateEnv({ NODE_ENV: "development" })).toThrow(/JWT_SECRET/);
  });

  test("refuse un cookie cross-site sans protection CSRF", () => {
    expect(() =>
      validateEnv({ ...validProductionEnv(), COOKIE_SAME_SITE: " NONE " })
    ).toThrow(/CSRF/);
  });
});
