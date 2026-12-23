jest.mock("../../models/associations", () => ({
  UserLibrary: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
  },
  Boardgame: { findByPk: jest.fn() },
  Note: { findAll: jest.fn() },
}));

const { UserLibrary, Boardgame } = require("../../models/associations");
const libraryController = require("../../controllers/libraryController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("libraryController P0", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  test("refuse une mise à jour sans statut au lieu de réinitialiser le prêt", async () => {
    const req = { user: { id: 1 }, params: { library_entry_id: "5" }, body: {} };
    const res = mockRes();

    await libraryController.updateGameStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(UserLibrary.findOne).not.toHaveBeenCalled();
  });

  test("conserve le prêt et permet d'effacer return_at avec null", async () => {
    const entry = {
      id: 5,
      user_id: 1,
      status: "emprunté",
      borrower_name: "Alice",
      borrowed_at: "2026-01-01T00:00:00.000Z",
      return_at: "2026-01-08T00:00:00.000Z",
      update: jest.fn().mockResolvedValue(undefined),
    };
    UserLibrary.findOne.mockResolvedValue(entry);
    UserLibrary.findByPk.mockResolvedValue({ id: 5 });
    const req = {
      user: { id: 1 },
      params: { library_entry_id: "5" },
      body: { status: "emprunté", return_at: null },
    };
    const res = mockRes();

    await libraryController.updateGameStatus(req, res);

    const updates = entry.update.mock.calls[0][0];
    expect(updates).toMatchObject({
      status: "emprunté",
      borrower_name: "Alice",
      return_at: null,
    });
    expect(updates.borrowed_at.toISOString()).toBe("2026-01-01T00:00:00.000Z");
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("refuse un retour antérieur au prêt sans écrire", async () => {
    const entry = {
      id: 5,
      user_id: 1,
      status: "possédé",
      borrower_name: null,
      borrowed_at: null,
      return_at: null,
      update: jest.fn(),
    };
    UserLibrary.findOne.mockResolvedValue(entry);
    const req = {
      user: { id: 1 },
      params: { library_entry_id: "5" },
      body: {
        status: "emprunté",
        borrower_name: "Alice",
        borrowed_at: "2026-01-10T00:00:00.000Z",
        return_at: "2026-01-01T00:00:00.000Z",
      },
    };
    const res = mockRes();

    await libraryController.updateGameStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(entry.update).not.toHaveBeenCalled();
  });

  test("accepte un retour le même jour que le prêt", async () => {
    const entry = {
      id: 5,
      user_id: 1,
      status: "possédé",
      borrower_name: null,
      borrowed_at: null,
      return_at: null,
      update: jest.fn().mockResolvedValue(undefined),
    };
    UserLibrary.findOne.mockResolvedValue(entry);
    UserLibrary.findByPk.mockResolvedValue({ id: 5 });
    const req = {
      user: { id: 1 },
      params: { library_entry_id: "5" },
      body: {
        status: "emprunté",
        borrower_name: "Alice",
        borrowed_at: "2026-01-10T15:00:00.000Z",
        return_at: "2026-01-10",
      },
    };
    const res = mockRes();

    await libraryController.updateGameStatus(req, res);

    expect(entry.update).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("refuse une date calendrier invalide", async () => {
    const entry = {
      id: 5,
      user_id: 1,
      status: "possédé",
      borrower_name: null,
      borrowed_at: null,
      return_at: null,
      update: jest.fn(),
    };
    UserLibrary.findOne.mockResolvedValue(entry);
    const req = {
      user: { id: 1 },
      params: { library_entry_id: "5" },
      body: {
        status: "emprunté",
        borrower_name: "Alice",
        borrowed_at: "2026-02-31",
        return_at: null,
      },
    };
    const res = mockRes();

    await libraryController.updateGameStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(entry.update).not.toHaveBeenCalled();
  });

  test("persiste les informations de prêt lors de l'ajout", async () => {
    Boardgame.findByPk.mockResolvedValue({ id: 3 });
    UserLibrary.findOne.mockResolvedValue(null);
    UserLibrary.create.mockResolvedValue({ id: 9 });
    UserLibrary.findByPk.mockResolvedValue({ id: 9 });
    const req = {
      user: { id: 1 },
      body: {
        boardgame_id: 3,
        status: "emprunté",
        borrower_name: "Alice",
        borrowed_at: "2026-01-01T00:00:00.000Z",
        return_at: null,
      },
    };
    const res = mockRes();

    await libraryController.addGameToLibrary(req, res);

    expect(UserLibrary.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 1,
        boardgame_id: 3,
        status: "emprunté",
        borrower_name: "Alice",
        return_at: null,
      })
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
