const User = require("../models/userModel.js");
const bcrypt = require("bcrypt");
require("dotenv").config();
const sanitizeHtml = require("sanitize-html");
const PasswordResetToken = require("../models/passwordResetToken.js");
const { toSafeUser } = require("../utils/safeUser");
const {
  clearSessionCookie,
  hasValidTokenVersion,
  setSessionCookie,
  verifySession,
} = require("../utils/authSession");
const { hashResetToken } = require("../utils/resetToken");
const { sendWelcomeMail } = require("../services/contactMail.js");

const defaultOptionsSanitize = {
  allowedTags: [],
  allowedAttributes: {},
};

const SAFE_USER_ATTRIBUTES = ["id", "email", "pseudo", "check", "role", "created_at", "updated_at"];
const SESSION_USER_ATTRIBUTES = [...SAFE_USER_ATTRIBUTES, "token_version"];

const isValidPassword = (password) =>
  typeof password === "string" &&
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/.test(password) &&
  Buffer.byteLength(password, "utf8") <= 72;

const userController = {
  passwordRegex: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/,
  emailRegex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,63}$/,

  read: async (req, res) => {
    try {
      const users = await User.findAll({ attributes: SAFE_USER_ATTRIBUTES });
      return res.status(200).json({
        message: "Liste des utilisateurs",
        users: users.map(toSafeUser),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Utilisateurs non trouvés" });
    }
  },

  /** Session douce : 200 + user null si non connecté (évite un 401 au boot). */
  session: async (req, res) => {
    try {
      const token = req.cookies?.token;
      if (!token) {
        return res.status(200).json({ user: null });
      }

      let decoded;
      try {
        decoded = verifySession(token);
      } catch {
        return res.status(200).json({ user: null });
      }

      const userId = Number(decoded?.user?.id);
      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(200).json({ user: null });
      }

      const user = await User.findByPk(userId, {
        attributes: SESSION_USER_ATTRIBUTES,
      });
      if (!user || !hasValidTokenVersion(decoded, user)) {
        return res.status(200).json({ user: null });
      }

      return res.status(200).json({
        message: `Utilisateur ${user.pseudo} en ligne`,
        user: toSafeUser(user),
      });
    } catch (error) {
      console.error(error);
      return res.status(200).json({ user: null });
    }
  },

  create: async (req, res) => {
    const { email, pseudo, password, passwordRepeat, confirmPassword } = req.body || {};
    const repeat = passwordRepeat ?? confirmPassword;
    const currentEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const currentPseudo = sanitizeHtml(
      typeof pseudo === "string" ? pseudo : "",
      defaultOptionsSanitize
    ).trim();

    try {
      if (!currentEmail || !currentPseudo || !password || !repeat) {
        return res.status(400).json({ message: "Tous les champs sont obligatoires" });
      }
      if (currentPseudo.length < 3 || currentPseudo.length > 50) {
        return res.status(400).json({ message: "Le pseudo doit contenir entre 3 et 50 caractères" });
      }
      if (currentEmail.length > 100 || !userController.emailRegex.test(currentEmail)) {
        return res.status(400).json({ message: "Le format de l'adresse mail n'est pas correct" });
      }
      if (!isValidPassword(password)) {
        return res.status(400).json({
          message: "Le mot de passe doit contenir 8 à 72 caractères, une minuscule, une majuscule et un chiffre.",
        });
      }
      if (password !== repeat) {
        return res.status(400).json({ message: "Les mots de passe ne correspondent pas." });
      }

      const existingEmail = await User.findOne({ where: { email: currentEmail } });
      if (existingEmail) {
        return res.status(409).json({ message: "Cette adresse mail est déjà prise" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
        email: currentEmail,
        pseudo: currentPseudo,
        password: hashedPassword,
        role: "user",
      });

      try {
        await sendWelcomeMail(currentEmail, currentPseudo);
      } catch (mailError) {
        console.error("Echec envoi mail de bienvenue :", mailError.message);
      }

      return res.status(201).json({
        message: "Inscription réussie ! Tu peux maintenant te connecter.",
        user: toSafeUser(user),
      });
    } catch (error) {
      console.error(error);
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ message: "Cette adresse mail est déjà prise" });
      }
      return res.status(500).json({ message: "Echec de l'inscription" });
    }
  },

  updatePassword: async (req, res) => {
    try {
      const id = Number.parseInt(req.user.id, 10);
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ message: "Utilisateur non trouvé !" });
      }

      const { password, newPassword, newPasswordRepeat } = req.body || {};
      if (typeof password !== "string" || typeof newPassword !== "string" || typeof newPasswordRepeat !== "string") {
        return res.status(400).json({ message: "Tous les champs sont obligatoires" });
      }
      if (!(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "L'ancien mot de passe n'est pas correct." });
      }
      if (!isValidPassword(newPassword)) {
        return res.status(400).json({
          message: "Le nouveau mot de passe doit contenir 8 à 72 caractères, une minuscule, une majuscule et un chiffre.",
        });
      }
      if (newPassword !== newPasswordRepeat) {
        return res.status(400).json({ message: "Les nouveaux mots de passe ne correspondent pas." });
      }
      if (password === newPassword) {
        return res.status(400).json({ message: "L'ancien mot de passe et le nouveau sont les mêmes." });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await user.update({
        password: hashedPassword,
        token_version: (user.token_version ?? 0) + 1,
      });
      setSessionCookie(res, user);
      return res.status(200).json({
        message: "Mot de passe modifié",
        user: toSafeUser(user),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Echec du changement de mot de passe" });
    }
  },

  deleteAccount: async (req, res) => {
    try {
      const idUser = Number.parseInt(req.user.id, 10);
      const userToDelete = await User.findByPk(idUser);
      if (!userToDelete) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      await userToDelete.destroy();
      clearSessionCookie(res);
      return res.status(200).json({ message: "Compte supprimé" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Echec de la suppression du compte !" });
    }
  },

  updatePasswordIfForgot: async (req, res) => {
    try {
      const tokenHash = hashResetToken(req.params.token);
      const idToken = await PasswordResetToken.findOne({
        where: { token: tokenHash },
      });
      if (!idToken) {
        return res.status(400).json({
          message: "Le lien n'est pas valide, refais une demande de changement de mot de passe.",
        });
      }

      const expiration = new Date(idToken.expiration).getTime();
      if (!Number.isFinite(expiration) || expiration <= Date.now()) {
        await PasswordResetToken.destroy({ where: { token: tokenHash } });
        return res.status(400).json({ message: "Le lien a expiré" });
      }

      const currentUser = await User.findByPk(idToken.user_id);
      if (!currentUser) {
        await PasswordResetToken.destroy({ where: { token: tokenHash } });
        return res.status(400).json({ message: "Le lien n'est plus valide" });
      }

      const { password, passwordRepeat } = req.body || {};
      if (typeof password !== "string" || typeof passwordRepeat !== "string" || !password || !passwordRepeat) {
        return res.status(400).json({ message: "Merci de bien vouloir remplir tous les champs" });
      }
      if (password !== passwordRepeat) {
        return res.status(400).json({ message: "Les mots de passe ne sont pas identiques !" });
      }
      if (!isValidPassword(password)) {
        return res.status(400).json({
          message: "Le mot de passe doit contenir 8 à 72 caractères, une minuscule, une majuscule et un chiffre.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await currentUser.update({
        password: hashedPassword,
        token_version: (currentUser.token_version ?? 0) + 1,
      });
      await PasswordResetToken.destroy({ where: { token: tokenHash } });
      clearSessionCookie(res);
      return res.status(200).json({ message: "Ton mot de passe est bien modifié" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Une erreur s'est produite, réessaie ultérieurement ou contacte l'administrateur",
      });
    }
  },
};

module.exports = userController;
