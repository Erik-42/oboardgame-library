const {
  normalizeStatus,
  isValidStatus,
  VALID_STATUSES,
} = require("../../utils/libraryStatus");

describe("libraryStatus", () => {
  test("défaut possédé si status vide", () => {
    expect(normalizeStatus()).toBe("possédé");
    expect(normalizeStatus(null)).toBe("possédé");
    expect(normalizeStatus("")).toBe("possédé");
  });

  test("mappe les alias anglais", () => {
    expect(normalizeStatus("owned")).toBe("possédé");
    expect(normalizeStatus("wanted")).toBe("souhaité");
    expect(normalizeStatus("borrowed")).toBe("emprunté");
    expect(normalizeStatus("played")).toBe("joué");
  });

  test("conserve les statuts français", () => {
    VALID_STATUSES.forEach((status) => {
      expect(normalizeStatus(status)).toBe(status);
      expect(isValidStatus(status)).toBe(true);
    });
  });

  test("rejette un statut inconnu via isValidStatus", () => {
    expect(isValidStatus(normalizeStatus("foobar"))).toBe(false);
  });
});
