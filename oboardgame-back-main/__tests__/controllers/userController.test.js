jest.mock("../../models/userModel.js", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findByPk: jest.fn(),
}));
jest.mock("bcrypt", () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));
jest.mock("../../utils/authSession", () => ({
  setSessionCookie: jest.fn(),
  clearSessionCookie: jest.fn(),
  verifySession: jest.fn(),
  hasValidTokenVersion: jest.fn(() => true),
}));
jest.mock("sanitize-html", () =>
  (value) => (typeof value === "string" ? value : "")
);

const User = require("../../models/userModel.js");
const bcrypt = require("bcrypt");
const userController = require("../../controllers/userController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const validBody = {
  email: "joueur@example.com",
  pseudo: "Joueur",
  password: "ValidPass1",
  passwordRepeat: "ValidPass1",
};

describe("userController.create (inscription)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      id: 1,
      email: "joueur@example.com",
      pseudo: "Joueur",
      role: "user",
      dataValues: { id: 1, email: "joueur@example.com", pseudo: "Joueur", role: "user" },
    });
    bcrypt.hash.mockResolvedValue("hashed-password");
  });

  test("crée un utilisateur avec des données valides", async () => {
    const req = { body: { ...validBody } };
    const res = mockRes();

    await userController.create(req, res);

    expect(User.findOne).toHaveBeenCalledWith({ where: { email: "joueur@example.com" } });
    expect(bcrypt.hash).toHaveBeenCalledWith("ValidPass1", 10);
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "joueur@example.com",
        pseudo: "Joueur",
        password: "hashed-password",
        role: "user",
      })
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Inscription réussie ! Tu peux maintenant te connecter.",
      })
    );
  });

  test("refuse les champs manquants", async () => {
    const req = { body: { email: "a@b.com" } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(User.create).not.toHaveBeenCalled();
  });

  test("refuse un pseudo trop court", async () => {
    const req = { body: { ...validBody, pseudo: "ab" } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(User.create).not.toHaveBeenCalled();
  });

  test("refuse un email invalide", async () => {
    const req = { body: { ...validBody, email: "pas-un-email" } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(User.create).not.toHaveBeenCalled();
  });

  test("refuse un mot de passe trop faible", async () => {
    const req = { body: { ...validBody, password: "weak", passwordRepeat: "weak" } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(User.create).not.toHaveBeenCalled();
  });

  test("refuse des mots de passe différents", async () => {
    const req = { body: { ...validBody, passwordRepeat: "AutrePass1" } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(User.create).not.toHaveBeenCalled();
  });

  test("refuse un email déjà pris (409)", async () => {
    User.findOne.mockResolvedValue({ email: "joueur@example.com" });
    const req = { body: { ...validBody } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(User.create).not.toHaveBeenCalled();
  });

  test("retourne 409 sur contrainte d'unicité DB", async () => {
    User.findOne.mockResolvedValue(null);
    const error = new Error("duplicate email");
    error.name = "SequelizeUniqueConstraintError";
    User.create.mockRejectedValue(error);
    const req = { body: { ...validBody } };
    const res = mockRes();

    await userController.create(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });
});

describe("userController.updatePassword (changement de mot de passe)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("refuse si l'ancien mot de passe est incorrect", async () => {
    const user = { id: 1, password: "old-hashed", token_version: 0, update: jest.fn() };
    User.findByPk.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(false);
    const req = {
      user: { id: 1 },
      body: { password: "wrong", newPassword: "NewPass1", newPasswordRepeat: "NewPass1" },
    };
    const res = mockRes();

    await userController.updatePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(user.update).not.toHaveBeenCalled();
  });

  test("refuse si le nouveau mot de passe est trop faible", async () => {
    const user = { id: 1, password: "old-hashed", token_version: 0, update: jest.fn() };
    User.findByPk.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(true);
    const req = {
      user: { id: 1 },
      body: { password: "OldPass1", newPassword: "weak", newPasswordRepeat: "weak" },
    };
    const res = mockRes();

    await userController.updatePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(user.update).not.toHaveBeenCalled();
  });

  test("modifie le mot de passe et incrémente token_version", async () => {
    const user = { id: 1, password: "old-hashed", token_version: 0, update: jest.fn() };
    User.findByPk.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(true);
    bcrypt.hash.mockResolvedValue("new-hashed");
    const req = {
      user: { id: 1 },
      body: { password: "OldPass1", newPassword: "NewPass1", newPasswordRepeat: "NewPass1" },
    };
    const res = mockRes();

    await userController.updatePassword(req, res);

    expect(user.update).toHaveBeenCalledWith({
      password: "new-hashed",
      token_version: 1,
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
