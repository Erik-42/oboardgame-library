const validateSchema = require("../../utils/validateSchema");

const mockDb = (columns) => ({
  getQueryInterface: () => ({
    describeTable: jest.fn().mockResolvedValue(columns),
  }),
});

describe("validateSchema", () => {
  test("accepte le schéma avec les colonnes de session P0", async () => {
    await expect(
      validateSchema(mockDb({ id: {}, role: {}, token_version: {} }))
    ).resolves.toBe(true);
  });

  test("exige la migration avant de démarrer sur un ancien schéma", async () => {
    await expect(validateSchema(mockDb({ id: {} }))).rejects.toMatchObject({
      code: "DB_SCHEMA_OUTDATED",
      message: expect.stringMatching(/migrate:p0/),
    });
  });
});
