const User = require("../models/userModel.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();
const sanitizeHtml = require("sanitize-html");
const RateLimiterMemory = require("rate-limiter-flexible/lib/RateLimiterMemory");
const { toSafeUser } = require("../utils/safeUser");

const defaultOptionsSanitize = {
  allowedTags: [],
  allowedAttributes: {},
};

const rateLimiter = new RateLimiterMemory({
  points: process.env.NODE_ENV === "production" ? 5 : 30,
  duration: 5 * 60,
});

const authController = {
  login: async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(401)
        .json({ message: "Tous les champs sont obligatoires !" });
    }

    const currentEmail = sanitizeHtml(
      email.toLowerCase(),
      defaultOptionsSanitize
    );
    const currentPassword = sanitizeHtml(password, defaultOptionsSanitize);

    try {
      if (!currentPassword || !currentEmail) {
        return res
          .status(401)
          .json({ message: "Tous les champs sont obligatoires !" });
      }

      try {
        await rateLimiter.consume(currentEmail);
      } catch (rateError) {
        if (rateError?.remainingPoints !== undefined || rateError?.msBeforeNext) {
          return res.status(429).json({
            message:
              "Trop de tentatives de connexion. Réessaie dans quelques minutes.",
          });
        }
        throw rateError;
      }

      const user = await User.findOne({
        where: { email: currentEmail },
        attributes: ["id", "email", "password", "pseudo", "check"],
      });

      if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
        return res
          .status(401)
          .json({ message: "Email ou mot de passe incorrect" });
      }

      // Succès : remet le compteur à zéro pour cet email
      await rateLimiter.delete(currentEmail).catch(() => {});

      const safeUser = toSafeUser(user);
      const token = jwt.sign({ user: safeUser }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "Strict" : "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res
        .status(200)
        .json({ message: "Connexion réussie !", user: safeUser });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la connexion" });
    }
  },

  logout: async (req, res) => {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "Strict" : "Lax",
    });
    return res.status(200).json({ message: "Déconnexion réussie" });
  },

  authorize: (req, res, next) => {
    if (process.env.USE_MOCK_AUTH === "true") {
      req.user = {
        id: 1,
        pseudo: "developpeur",
        email: "developpeur@example.com",
        check: true,
      };
      return next();
    }

    try {
      const token = req.cookies.token;
      if (!token) {
        return res.status(401).json({ message: "Token manquant" });
      }

      const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
      req.user = toSafeUser(decodedToken.user);
      if (!req.user?.id) {
        return res.status(401).json({ message: "Token invalide" });
      }
      next();
    } catch (error) {
      console.error("Erreur d'authentification:", error);
      return res
        .status(401)
        .json({ message: "Non autorisé - Token invalide ou expiré" });
    }
  },
};

module.exports = authController;
