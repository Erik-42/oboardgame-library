jest.mock("../../models/associations", () => ({
  Boardgame: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

const { Boardgame } = require("../../models/associations");
const {
  enrichWithLocalIds,
  importByBggId,
} = require("../../services/bggCatalog");

describe("bggCatalog P0", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("enrichit les identifiants locaux en une seule requête", async () => {
    Boardgame.findAll.mockResolvedValue([{ id: 7, bgg_id: 42 }]);
    const games = [
      { bgg_id: 42, name: "Azul", source: "bgg" },
      { bgg_id: 43, name: "Catan", source: "bgg" },
    ];

    const result = await enrichWithLocalIds(games);

    expect(Boardgame.findAll).toHaveBeenCalledTimes(1);
    expect(Boardgame.findAll).toHaveBeenCalledWith({
      where: { bgg_id: [42, 43] },
      attributes: ["id", "bgg_id"],
    });
    expect(result[0]).toEqual({ bgg_id: 42, name: "Azul", source: "local", id: 7 });
    expect(result[1]).toEqual(games[1]);
  });

  test("ne lance pas de ReferenceError sans identifiant BGG", async () => {
    await expect(enrichWithLocalIds([{ name: "Local" }])).resolves.toEqual([
      { name: "Local" },
    ]);
    expect(Boardgame.findAll).not.toHaveBeenCalled();
  });

  test.each([0, -1, 1.5, "abc"])("refuse l'identifiant BGG invalide %p", async (id) => {
    await expect(importByBggId(id)).rejects.toMatchObject({ code: "BGG_INVALID_ID" });
    expect(Boardgame.findOne).not.toHaveBeenCalled();
  });
});
