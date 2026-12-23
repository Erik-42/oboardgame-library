const originalEnv = {
  JWT_SECRET: process.env.JWT_SECRET,
  USE_MOCK_AUTH: process.env.USE_MOCK_AUTH,
  NODE_ENV: process.env.NODE_ENV,
};

jest.mock("../../models/userModel.js", () => ({
  findByPk: jest.fn(),
}));

const jwt = require("jsonwebtoken");
const User = require("../../models/userModel.js");
const authController = require("../../controllers/authController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const signToken = (tokenVersion = 0) =>
  jwt.sign(
    {
      user: { id: 1, email: "dev@example.com", pseudo: "Dev" },
      tokenVersion,
    },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "1h" }
  );

describe("authController.authorize", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.USE_MOCK_AUTH = "false";
    process.env.NODE_ENV = "development";
    User.findByPk.mockReset();
  });

  afterAll(() => {
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
  });

  test("refuse sans cookie token", async () => {
    const req = { cookies: {} };
    const res = mockRes();
    const next = jest.fn();

    await authController.authorize(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Token manquant" });
    expect(next).not.toHaveBeenCalled();
  });

  test("accepte un JWT valide après vérification de l'utilisateur en base", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      email: "dev@example.com",
      pseudo: "Dev",
      check: true,
      role: "user",
      token_version: 0,
    });
    const req = { cookies: { token: signToken() } };
    const res = mockRes();
    const next = jest.fn();

    await authController.authorize(req, res, next);

    expect(User.findByPk).toHaveBeenCalledWith(1, expect.any(Object));
    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({
      id: 1,
      email: "dev@example.com",
      pseudo: "Dev",
      check: true,
      role: "user",
    });
    expect(req.user.password).toBeUndefined();
    expect(req.user.token_version).toBeUndefined();
  });

  test("refuse le token d'un utilisateur supprimé", async () => {
    User.findByPk.mockResolvedValue(null);
    const req = { cookies: { token: signToken() } };
    const res = mockRes();
    const next = jest.fn();

    await authController.authorize(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Session invalide ou révoquée" });
    expect(next).not.toHaveBeenCalled();
  });

  test("refuse un token dont la version est obsolète", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      email: "dev@example.com",
      pseudo: "Dev",
      check: true,
      role: "user",
      token_version: 1,
    });
    const req = { cookies: { token: signToken(0) } };
    const res = mockRes();
    const next = jest.fn();

    await authController.authorize(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("USE_MOCK_AUTH=true force l'utilisateur mock uniquement hors production", async () => {
    process.env.USE_MOCK_AUTH = "true";
    const req = { cookies: {} };
    const res = mockRes();
    const next = jest.fn();

    await authController.authorize(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user.id).toBe(1);
    expect(req.user.role).toBe("admin");
  });

  test("USE_MOCK_AUTH=true ne contourne pas l'authentification en production", async () => {
    process.env.USE_MOCK_AUTH = "true";
    process.env.NODE_ENV = "production";
    const req = { cookies: {} };
    const res = mockRes();
    const next = jest.fn();

    await authController.authorize(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("distingue une indisponibilité DB d'un token invalide", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    User.findByPk.mockRejectedValue(new Error("database unavailable"));
    const req = { cookies: { token: signToken() } };
    const res = mockRes();
    const next = jest.fn();

    try {
      await authController.authorize(req, res, next);

      expect(res.status).toHaveBeenCalledWith(503);
      expect(res.json).toHaveBeenCalledWith({
        message: "Service d'authentification temporairement indisponible",
      });
      expect(next).not.toHaveBeenCalled();
    } finally {
      consoleSpy.mockRestore();
    }
  });
});
