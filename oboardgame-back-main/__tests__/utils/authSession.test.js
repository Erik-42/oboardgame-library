const {
  clearSessionCookie,
  getCookieOptions,
  hasValidTokenVersion,
  setSessionCookie,
  signSession,
  verifySession,
} = require("../../utils/authSession");

describe("authSession", () => {
  const originalSecret = process.env.JWT_SECRET;
  const originalNodeEnv = process.env.NODE_ENV;
  const originalSameSite = process.env.COOKIE_SAME_SITE;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.NODE_ENV = "development";
    delete process.env.COOKIE_SAME_SITE;
  });

  afterAll(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalSameSite === undefined) delete process.env.COOKIE_SAME_SITE;
    else process.env.COOKIE_SAME_SITE = originalSameSite;
  });

  test("signe et vérifie un token HS256 avec version et utilisateur safe", () => {
    const token = signSession({
      id: 1,
      email: "dev@example.com",
      pseudo: "Dev",
      check: true,
      role: "admin",
      token_version: 2,
      password: "secret",
    });
    const decoded = verifySession(token);

    expect(decoded.tokenVersion).toBe(2);
    expect(decoded.user.role).toBe("admin");
    expect(decoded.user.password).toBeUndefined();
    expect(decoded.user.token_version).toBeUndefined();
    expect(hasValidTokenVersion(decoded, { token_version: 2 })).toBe(true);
    expect(hasValidTokenVersion(decoded, { token_version: 1 })).toBe(false);
  });

  test("applique les options de cookie et permet de le clear", () => {
    const res = { cookie: jest.fn(), clearCookie: jest.fn() };
    setSessionCookie(res, { id: 1, token_version: 0 });
    clearSessionCookie(res);

    expect(res.cookie).toHaveBeenCalledWith(
      "token",
      expect.any(String),
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" })
    );
    expect(res.clearCookie).toHaveBeenCalledWith(
      "token",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" })
    );
    expect(getCookieOptions().secure).toBe(false);
  });

  test("normalise la casse et les espaces de SameSite", () => {
    process.env.COOKIE_SAME_SITE = " STRICT ";
    expect(getCookieOptions()).toMatchObject({ sameSite: "strict", secure: false });
  });
});
