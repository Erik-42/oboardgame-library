const {
  createLoginRateLimiter,
  createRateLimiter,
} = require("../../middleware/rateLimit");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("rateLimit", () => {
  test("bloque la requête qui dépasse la limite", async () => {
    const middleware = createRateLimiter({
      points: 1,
      devPoints: 1,
      duration: 60,
      keyGenerator: () => "test-key",
    });
    const req = {};
    const firstRes = mockRes();
    const firstNext = jest.fn();
    await middleware(req, firstRes, firstNext);
    expect(firstNext).toHaveBeenCalled();

    const secondRes = mockRes();
    const secondNext = jest.fn();
    await middleware(req, secondRes, secondNext);
    expect(secondRes.status).toHaveBeenCalledWith(429);
    expect(secondNext).not.toHaveBeenCalled();
  });

  test("ne verrouille pas un compte après cinq tentatives depuis la même IP", async () => {
    const previousEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const middleware = createLoginRateLimiter();
    const req = {
      ip: "203.0.113.10",
      body: { email: "victime@example.com" },
    };

    try {
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const res = mockRes();
        const next = jest.fn();
        await middleware(req, res, next);
        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalledWith(429);
      }
    } finally {
      if (previousEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousEnv;
    }
  });
});
