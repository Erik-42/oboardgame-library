const User = require("../models/userModel.js");
const bcrypt = require("bcrypt");
require("dotenv").config();
const { toSafeUser } = require("../utils/safeUser");
const {
  clearSessionCookie,
  hasValidTokenVersion,
  setSessionCookie,
  verifySession,
} = require("../utils/authSession");

const authController = {
  login: async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires !" });
    }

    const currentEmail = email.trim().toLowerCase();

    try {
      const user = await User.findOne({
        where: { email: currentEmail },
        attributes: ["id", "email", "password", "pseudo", "check", "role", "token_version"],
      });

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Email ou mot de passe incorrect" });
      }

      setSessionCookie(res, user);
      return res.status(200).json({
        message: "Connexion réussie !",
        user: toSafeUser(user),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la connexion" });
    }
  },

  logout: async (req, res) => {
    clearSessionCookie(res);
    return res.status(200).json({ message: "Déconnexion réussie" });
  },

  authorize: async (req, res, next) => {
    if (process.env.USE_MOCK_AUTH === "true" && process.env.NODE_ENV !== "production") {
      req.user = {
        id: 1,
        pseudo: "developpeur",
        email: "developpeur@example.com",
        check: true,
        role: "admin",
      };
      return next();
    }

    try {
      const token = req.cookies?.token;
      if (!token) {
        return res.status(401).json({ message: "Token manquant" });
      }

      const decodedToken = verifySession(token);
      const userId = Number(decodedToken?.user?.id);
      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({ message: "Token invalide" });
      }

      const user = await User.findByPk(userId, {
        attributes: ["id", "email", "pseudo", "check", "role", "token_version"],
      });
      if (!user || !hasValidTokenVersion(decodedToken, user)) {
        return res.status(401).json({ message: "Session invalide ou révoquée" });
      }

      req.user = toSafeUser(user);
      return next();
    } catch (error) {
      const tokenErrors = ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"];
      if (tokenErrors.includes(error.name)) {
        return res.status(401).json({
          message: "Non autorisé - Token invalide ou expiré",
        });
      }
      console.error("Erreur d'authentification:", error.message);
      return res.status(503).json({
        message: "Service d'authentification temporairement indisponible",
      });
    }
  },
};

module.exports = authController;
