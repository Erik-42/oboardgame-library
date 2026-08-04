const { toSafeUser } = require("../../utils/safeUser");

describe("safeUser", () => {
  test("retire le mot de passe d'un objet plain", () => {
    expect(
      toSafeUser({
        id: 1,
        email: "dev@example.com",
        pseudo: "Dev",
        check: true,
        password: "$2b$10$secret",
      })
    ).toEqual({
      id: 1,
      email: "dev@example.com",
      pseudo: "Dev",
      check: true,
    });
  });

  test("supporte un modèle Sequelize (dataValues)", () => {
    expect(
      toSafeUser({
        dataValues: {
          id: 2,
          email: "a@b.c",
          pseudo: "A",
          check: false,
          password: "hash",
        },
      })
    ).toEqual({
      id: 2,
      email: "a@b.c",
      pseudo: "A",
      check: false,
    });
  });

  test("conserve created_at / updated_at s'ils sont présents", () => {
    expect(
      toSafeUser({
        id: 1,
        email: "a@b.c",
        pseudo: "A",
        check: true,
        password: "x",
        created_at: "2026-01-01",
        updated_at: "2026-01-02",
      })
    ).toEqual({
      id: 1,
      email: "a@b.c",
      pseudo: "A",
      check: true,
      created_at: "2026-01-01",
      updated_at: "2026-01-02",
    });
  });

  test("retourne null si user absent", () => {
    expect(toSafeUser(null)).toBeNull();
    expect(toSafeUser(undefined)).toBeNull();
  });
});
