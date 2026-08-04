const {
  inferType,
  mapThingToBoardgame,
  applyClientFilters,
  decodeEntities,
} = require("../../services/bggMapper");

describe("bggMapper", () => {
  test("decodeEntities nettoie le HTML BGG", () => {
    expect(decodeEntities("Azul &amp; <i>fun</i>")).toBe("Azul & fun");
  });

  test("inferType mappe catégories vers ENUM local", () => {
    expect(inferType(["Card Game"], [])).toBe("Cartes");
    expect(inferType(["Dice"], [])).toBe("Dés");
    expect(inferType(["Strategy"], [])).toBe("Plateau");
  });

  test("mapThingToBoardgame extrait les champs utiles", () => {
    const mapped = mapThingToBoardgame({
      "@_id": "169786",
      name: [{ "@_type": "primary", "@_value": "Azul" }],
      description: "A beautiful tile game &amp; classic.",
      minplayers: { "@_value": "2" },
      maxplayers: { "@_value": "4" },
      playingtime: { "@_value": "45" },
      minage: { "@_value": "8" },
      yearpublished: { "@_value": "2017" },
      image: "https://example.com/azul.jpg",
      thumbnail: "https://example.com/azul-thumb.jpg",
      link: [
        { "@_type": "boardgamecategory", "@_value": "Abstract Strategy" },
        { "@_type": "boardgamemechanic", "@_value": "Tile Placement" },
      ],
    });

    expect(mapped.bgg_id).toBe(169786);
    expect(mapped.name).toBe("Azul");
    expect(mapped.player_min).toBe(2);
    expect(mapped.player_max).toBe(4);
    expect(mapped.time).toBe(45);
    expect(mapped.age).toBe(8);
    expect(mapped.source).toBe("bgg");
    expect(mapped.id).toBeNull();
    expect(mapped.description).toContain("beautiful tile game");
  });

  test("applyClientFilters respecte type et durée", () => {
    const game = {
      type: "Cartes",
      player_min: 2,
      player_max: 4,
      time: 45,
    };
    expect(applyClientFilters(game, { type: "Cartes" })).toBe(true);
    expect(applyClientFilters(game, { type: "Dés" })).toBe(false);
    expect(applyClientFilters(game, { duration: "30-60" })).toBe(true);
    expect(applyClientFilters(game, { duration: "120+" })).toBe(false);
  });
});
