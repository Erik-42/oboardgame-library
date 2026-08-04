const {
  buildBoardgamePayload,
  validateBoardgamePayload,
} = require("../../utils/boardgamePayload");

describe("boardgamePayload", () => {
  test("mappe les alias front min_players / playtime", () => {
    const payload = buildBoardgamePayload({
      name: "Catan",
      min_players: "3",
      max_players: "4",
      playtime: "90",
      age: "10",
      type: "Plateau",
    });

    expect(payload).toEqual({
      name: "Catan",
      player_min: 3,
      player_max: 4,
      time: 90,
      age: 10,
      type: "Plateau",
    });
  });

  test("valide un payload correct", () => {
    const payload = buildBoardgamePayload({
      name: "Azul",
      player_min: 2,
      player_max: 4,
      time: 45,
      age: 8,
      type: "Plateau",
    });
    expect(validateBoardgamePayload(payload)).toEqual({ ok: true });
  });

  test("refuse un nom vide", () => {
    const result = validateBoardgamePayload(
      buildBoardgamePayload({
        name: "",
        player_min: 2,
        player_max: 4,
        time: 30,
        age: 8,
        type: "Cartes",
      })
    );
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/nom/i);
  });

  test("refuse un âge hors bornes", () => {
    const result = validateBoardgamePayload({
      name: "Test",
      player_min: 2,
      player_max: 4,
      time: 30,
      age: 99,
      type: "Dés",
    });
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/age/i);
  });
});
