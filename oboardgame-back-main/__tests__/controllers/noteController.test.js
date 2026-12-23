jest.mock("../../models/associations", () => ({
  Note: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn(),
  },
  Boardgame: { findByPk: jest.fn() },
  UserLibrary: { findOne: jest.fn() },
}));

const { Note, Boardgame, UserLibrary } = require("../../models/associations");
const noteController = require("../../controllers/noteController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const parseId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

describe("noteController P3", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe("listForUser", () => {
    test("retourne les notes de l'utilisateur", async () => {
      const notes = [{ id: 1, user_id: 1, boardgame_id: 2, rating: 5 }];
      Note.findAll.mockResolvedValue(notes);
      const req = { user: { id: 1 } };
      const res = mockRes();

      await noteController.listForUser(req, res);

      expect(Note.findAll).toHaveBeenCalledWith({
        where: { user_id: 1 },
        include: [{ model: Boardgame, as: "boardgame" }],
        order: [["updated_at", "DESC"]],
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Notes récupérées",
        data: notes,
      });
    });

    test("refuse un utilisateur invalide", async () => {
      const req = { user: { id: "abc" } };
      const res = mockRes();

      await noteController.listForUser(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(Note.findAll).not.toHaveBeenCalled();
    });
  });

  describe("getByBoardgame", () => {
    test("retourne la note d'un jeu pour l'utilisateur", async () => {
      const note = { id: 1, user_id: 1, boardgame_id: 2, rating: 4 };
      Note.findOne.mockResolvedValue(note);
      const req = { user: { id: 1 }, params: { boardgameId: "2" } };
      const res = mockRes();

      await noteController.getByBoardgame(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Note trouvée",
        data: note,
      });
    });

    test("retourne null quand aucune note", async () => {
      Note.findOne.mockResolvedValue(null);
      const req = { user: { id: 1 }, params: { boardgameId: "2" } };
      const res = mockRes();

      await noteController.getByBoardgame(req, res);

      expect(res.json).toHaveBeenCalledWith({
        message: "Aucune note pour ce jeu.",
        data: null,
      });
    });

    test("refuse un identifiant de jeu invalide", async () => {
      const req = { user: { id: 1 }, params: { boardgameId: "abc" } };
      const res = mockRes();

      await noteController.getByBoardgame(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe("upsert", () => {
    test("crée une nouvelle note", async () => {
      Boardgame.findByPk.mockResolvedValue({ id: 2 });
      UserLibrary.findOne.mockResolvedValue({ id: 5 });
      Note.findOne.mockResolvedValue(null);
      Note.create.mockResolvedValue({ id: 9, user_id: 1, boardgame_id: 2, rating: 5 });
      Note.findByPk.mockResolvedValue({ id: 9, rating: 5 });
      const req = { user: { id: 1 }, params: { boardgameId: "2" }, body: { rating: 5, comment: "Super jeu" } };
      const res = mockRes();

      await noteController.upsert(req, res);

      expect(Note.create).toHaveBeenCalledWith({
        user_id: 1,
        boardgame_id: 2,
        rating: 5,
        comment: "Super jeu",
      });
      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("met à jour une note existante", async () => {
      const existing = { id: 3, update: jest.fn().mockResolvedValue(undefined) };
      Boardgame.findByPk.mockResolvedValue({ id: 2 });
      UserLibrary.findOne.mockResolvedValue({ id: 5 });
      Note.findOne.mockResolvedValue(existing);
      Note.findByPk.mockResolvedValue({ id: 3, rating: 8 });
      const req = { user: { id: 1 }, params: { boardgameId: "2" }, body: { rating: 8, comment: "Encore mieux" } };
      const res = mockRes();

      await noteController.upsert(req, res);

      expect(existing.update).toHaveBeenCalledWith({ rating: 8, comment: "Encore mieux" });
      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("refuse une note invalide (rating hors borne)", async () => {
      const req = { user: { id: 1 }, params: { boardgameId: "2" }, body: { rating: 11 } };
      const res = mockRes();

      await noteController.upsert(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(Note.findOne).not.toHaveBeenCalled();
    });

    test("refuse si le jeu n'est pas en bibliothèque", async () => {
      Boardgame.findByPk.mockResolvedValue({ id: 2 });
      UserLibrary.findOne.mockResolvedValue(null);
      const req = { user: { id: 1 }, params: { boardgameId: "2" }, body: { rating: 5 } };
      const res = mockRes();

      await noteController.upsert(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    test("retourne 409 sur contrainte d'unicité (note dupliquée)", async () => {
      Boardgame.findByPk.mockResolvedValue({ id: 2 });
      UserLibrary.findOne.mockResolvedValue({ id: 5 });
      Note.findOne.mockResolvedValue(null);
      Note.create.mockRejectedValue(Object.assign(new Error("duplicate"), { name: "SequelizeUniqueConstraintError" }));
      const req = { user: { id: 1 }, params: { boardgameId: "2" }, body: { rating: 5 } };
      const res = mockRes();

      await noteController.upsert(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Une note existe déjà pour ce jeu.",
      });
    });
  });

  describe("remove", () => {
    test("supprime une note existante", async () => {
      const note = { id: 3, destroy: jest.fn().mockResolvedValue(undefined) };
      Note.findOne.mockResolvedValue(note);
      const req = { user: { id: 1 }, params: { boardgameId: "2" } };
      const res = mockRes();

      await noteController.remove(req, res);

      expect(note.destroy).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "Note supprimée" });
    });

    test("retourne 404 si la note n'existe pas", async () => {
      Note.findOne.mockResolvedValue(null);
      const req = { user: { id: 1 }, params: { boardgameId: "2" } };
      const res = mockRes();

      await noteController.remove(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});
