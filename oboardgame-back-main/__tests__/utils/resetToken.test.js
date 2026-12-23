const { generateResetToken, hashResetToken } = require("../../utils/resetToken");

describe("resetToken", () => {
  test("génère un secret aléatoire et ne stocke que son hash", () => {
    const generated = generateResetToken();

    expect(generated.token).toMatch(/^[a-f0-9]{64}$/);
    expect(generated.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(generated.tokenHash).not.toBe(generated.token);
    expect(generated.tokenHash).toBe(hashResetToken(generated.token));
    expect(generated.expiration.getTime()).toBeGreaterThan(Date.now());
  });

  test("produit des tokens différents", () => {
    expect(generateResetToken().token).not.toBe(generateResetToken().token);
  });
});
