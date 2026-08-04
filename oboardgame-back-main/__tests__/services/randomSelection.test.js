const randomSelection = require("../../services/randomSelection");

describe("randomSelection", () => {
  test("retourne null si liste vide", () => {
    expect(randomSelection([])).toBeNull();
    expect(randomSelection(null)).toBeNull();
  });

  test("retourne un élément de la liste", () => {
    const games = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const picked = randomSelection(games);
    expect(games).toContainEqual(picked);
  });
});
