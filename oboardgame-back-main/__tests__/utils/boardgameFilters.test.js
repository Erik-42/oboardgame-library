const { Op } = require("sequelize");
const { buildBoardgameFilters } = require("../../utils/boardgameFilters");

describe("buildBoardgameFilters", () => {
  test("filtre par nom (q)", () => {
    const where = buildBoardgameFilters({ q: "Catan" });
    expect(where.name).toEqual({ [Op.iLike]: "%Catan%" });
  });

  test("filtre par type", () => {
    expect(buildBoardgameFilters({ type: "Cartes" }).type).toBe("Cartes");
    expect(buildBoardgameFilters({ type: "Invalide" }).type).toBeUndefined();
  });

  test("filtre joueurs 5+", () => {
    const where = buildBoardgameFilters({ players: "5+" });
    expect(where[Op.and]).toEqual([{ player_max: { [Op.gte]: 5 } }]);
  });

  test("filtre durée 30-60", () => {
    const where = buildBoardgameFilters({ duration: "30-60" });
    expect(where[Op.and]).toEqual([{ time: { [Op.between]: [30, 60] } }]);
  });

  test("combine q + type + duration", () => {
    const where = buildBoardgameFilters({
      q: "azul",
      type: "Plateau",
      duration: "30",
    });
    expect(where.name).toEqual({ [Op.iLike]: "%azul%" });
    expect(where.type).toBe("Plateau");
    expect(where[Op.and]).toEqual([{ time: { [Op.lte]: 30 } }]);
  });
});
