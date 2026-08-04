process.env.JWT_SECRET = "test-secret";
process.env.USE_MOCK_AUTH = "false";

jest.mock("../../models/userModel.js", () => ({}));
jest.mock("rate-limiter-flexible/lib/RateLimiterMemory", () => {
  return jest.fn().mockImplementation(() => ({
    consume: jest.fn().mockResolvedValue(undefined),
  }));
});

const jwt = require("jsonwebtoken");
const authController = require("../../controllers/authController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("authController.authorize", () => {
  const originalMock = process.env.USE_MOCK_AUTH;

  afterEach(() => {
    process.env.USE_MOCK_AUTH = originalMock;
    jest.clearAllMocks();
  });

  test("refuse sans cookie token", () => {
    process.env.USE_MOCK_AUTH = "false";
    const req = { cookies: {} };
    const res = mockRes();
    const next = jest.fn();

    authController.authorize(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Token manquant" });
    expect(next).not.toHaveBeenCalled();
  });

  test("accepte un JWT valide et remplit req.user sans password", () => {
    process.env.USE_MOCK_AUTH = "false";
    const token = jwt.sign(
      {
        user: {
          id: 1,
          email: "dev@example.com",
          pseudo: "Dev",
          check: true,
          password: "should-not-leak",
        },
      },
      process.env.JWT_SECRET
    );
    const req = { cookies: { token } };
    const res = mockRes();
    const next = jest.fn();

    authController.authorize(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({
      id: 1,
      email: "dev@example.com",
      pseudo: "Dev",
      check: true,
    });
    expect(req.user.password).toBeUndefined();
  });

  test("USE_MOCK_AUTH=true force l'utilisateur mock", () => {
    process.env.USE_MOCK_AUTH = "true";
    const req = { cookies: {} };
    const res = mockRes();
    const next = jest.fn();

    authController.authorize(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user.id).toBe(1);
    expect(req.user.pseudo).toBe("developpeur");
  });
});
