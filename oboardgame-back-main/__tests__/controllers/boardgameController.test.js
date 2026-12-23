jest.mock("../../models/associations", () => ({
  Boardgame: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
  },
  UserLibrary: {},
  Note: {},
  User: {},
  PasswordResetToken: {},
}));

const { Boardgame } = require("../../models/associations");
const boardgameController = require("../../controllers/boardgameController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("boardgameController P0", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  test("la mise à jour ignore les champs hors whitelist", async () => {
    const current = {
      id: 1,
      name: "Ancien nom",
      player_min: 2,
      player_max: 4,
      time: 30,
      age: 8,
      type: "Plateau",
      description: null,
      image: null,
      thumbnail: null,
      bgg_id: null,
      toJSON: () => ({
        id: 1,
        name: "Ancien nom",
        player_min: 2,
        player_max: 4,
        time: 30,
        age: 8,
        type: "Plateau",
        description: null,
        image: null,
        thumbnail: null,
        bgg_id: null,
      }),
      update: jest.fn().mockResolvedValue(undefined),
    };
    Boardgame.findByPk.mockResolvedValue(current);
    const req = {
      params: { id: "1" },
      body: { name: "Nouveau nom", id: 999, role: "admin" },
    };
    const res = mockRes();

    await boardgameController.update(req, res);

    const payload = current.update.mock.calls[0][0];
    expect(payload).toMatchObject({ name: "Nouveau nom", player_min: 2 });
    expect(payload.id).toBeUndefined();
    expect(payload.role).toBeUndefined();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("la mise à jour canonise les alias players et playtime", async () => {
    const current = {
      id: 1,
      name: "Jeu",
      player_min: 2,
      player_max: 4,
      time: 30,
      age: 8,
      type: "Plateau",
      description: null,
      image: null,
      thumbnail: null,
      bgg_id: null,
      toJSON: () => ({
        id: 1,
        name: "Jeu",
        player_min: 2,
        player_max: 4,
        time: 30,
        age: 8,
        type: "Plateau",
        description: null,
        image: null,
        thumbnail: null,
        bgg_id: null,
      }),
      update: jest.fn().mockResolvedValue(undefined),
    };
    Boardgame.findByPk.mockResolvedValue(current);
    const req = {
      params: { id: "1" },
      body: { min_players: 3, max_players: 5, playtime: 45 },
    };
    const res = mockRes();

    await boardgameController.update(req, res);

    const payload = current.update.mock.calls[0][0];
    expect(payload).toMatchObject({ player_min: 3, player_max: 5, time: 45 });
    expect(payload.min_players).toBeUndefined();
    expect(payload.max_players).toBeUndefined();
    expect(payload.playtime).toBeUndefined();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("la mise à jour retourne 409 en cas de conflit d'unicité", async () => {
    const error = new Error("duplicate bgg_id");
    error.name = "SequelizeUniqueConstraintError";
    const current = {
      toJSON: () => ({
        name: "Jeu",
        player_min: 2,
        player_max: 4,
        time: 30,
        age: 8,
        type: "Plateau",
      }),
      update: jest.fn().mockRejectedValue(error),
    };
    Boardgame.findByPk.mockResolvedValue(current);
    const req = { params: { id: "1" }, body: { name: "Nouveau nom" } };
    const res = mockRes();

    await boardgameController.update(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "Ce jeu ou cet identifiant BGG existe déjà.",
    });
  });

  test("la suppression transforme une erreur DB en réponse 500", async () => {
    Boardgame.findByPk.mockRejectedValue(new Error("database unavailable"));
    const req = { params: { id: "1" } };
    const res = mockRes();

    await expect(boardgameController.delete(req, res)).resolves.toBeDefined();

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Echec de la suppression du jeu" });
  });
});
