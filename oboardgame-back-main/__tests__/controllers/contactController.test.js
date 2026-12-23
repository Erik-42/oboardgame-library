jest.mock("../services/contactMail.js", () => jest.fn());
jest.mock("../models/userModel.js", () => ({
  findOne: jest.fn(),
}));
jest.mock("../models/passwordResetToken.js", () => ({
  destroy: jest.fn(),
  create: jest.fn(),
}));
jest.mock("../services/templateHtml/ForgotPassword.js", () =>
  jest.fn(() => "<html>reset</html>")
);
jest.mock("../utils/resetToken", () => ({
  generateResetToken: jest.fn(() => ({
    token: "reset-token",
    tokenHash: "reset-token-hash",
    expiration: new Date(Date.now() + 60 * 60 * 1000),
  })),
  hashResetToken: jest.fn((t) => `hash-${t}`),
}));
jest.mock("sanitize-html", () =>
  (value) => (typeof value === "string" ? value : "")
);

const sendMail = require("../services/contactMail.js");
const User = require("../models/userModel.js");
const PasswordResetToken = require("../models/passwordResetToken.js");
const contactController = require("../controllers/contactController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("contactController.sendContact (formulaire de contact)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sendMail.mockResolvedValue({ messageId: "test" });
  });

  test("envoie un message de contact valide", async () => {
    const req = {
      body: {
        name: "Jean Dupont",
        email: "jean@example.com",
        subject: "Question",
        message: "Bonjour, j'ai une question.",
      },
    };
    const res = mockRes();

    await contactController.sendContact(req, res);

    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: "Message envoyé" });
  });

  test("refuse les champs manquants", async () => {
    const req = { body: { name: "Jean" } };
    const res = mockRes();

    await contactController.sendContact(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  test("refuse un email invalide", async () => {
    const req = {
      body: { name: "Jean", email: "pas-un-email", subject: "S", message: "M" },
    };
    const res = mockRes();

    await contactController.sendContact(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  test("retourne 503 si le service de contact n'est pas configuré", async () => {
    const originalContactInbox = process.env.CONTACT_INBOX;
    const originalEmail = process.env.EMAIL;
    delete process.env.CONTACT_INBOX;
    delete process.env.EMAIL;
    process.env.NODE_ENV = "production";

    const req = {
      body: { name: "Jean", email: "jean@example.com", subject: "S", message: "M" },
    };
    const res = mockRes();

    await contactController.sendContact(req, res);

    expect(res.status).toHaveBeenCalledWith(503);

    process.env.CONTACT_INBOX = originalContactInbox;
    process.env.EMAIL = originalEmail;
  });
});

describe("contactController.forgotPassword (mot de passe oublié)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("refuse si l'email est manquant", async () => {
    const req = { body: {} };
    const res = mockRes();

    await contactController.forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("retourne un message neutre si l'utilisateur n'existe pas", async () => {
    User.findOne.mockResolvedValue(null);
    const req = { body: { email: "inconnu@example.com" } };
    const res = mockRes();

    await contactController.forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Si un compte existe pour cet email, un message a été envoyé.",
      })
    );
    expect(PasswordResetToken.create).not.toHaveBeenCalled();
  });

  test("crée un token de reset et envoie un email si l'utilisateur existe", async () => {
    const user = { id: 1, email: "joueur@example.com", pseudo: "Joueur" };
    User.findOne.mockResolvedValue(user);
    PasswordResetToken.destroy.mockResolvedValue(undefined);
    PasswordResetToken.create.mockResolvedValue(undefined);
    const req = { body: { email: "joueur@example.com" } };
    const res = mockRes();

    await contactController.forgotPassword(req, res);

    expect(PasswordResetToken.destroy).toHaveBeenCalledWith({ where: { user_id: 1 } });
    expect(PasswordResetToken.create).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 1, token: "reset-token-hash" })
    );
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
