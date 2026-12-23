const requireAdmin = require("../../middleware/requireAdmin");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("requireAdmin", () => {
  test("refuse un utilisateur standard", () => {
    const res = mockRes();
    const next = jest.fn();
    requireAdmin({ user: { role: "user" } }, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("laisse passer un admin", () => {
    const res = mockRes();
    const next = jest.fn();
    requireAdmin({ user: { role: "admin" } }, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
