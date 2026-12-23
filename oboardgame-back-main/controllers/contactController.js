const sendMail = require("../services/contactMail.js");
require("dotenv").config();
const User = require("../models/userModel.js");
const sanitizeHtml = require("sanitize-html");
const createHtmlForgotPassword = require("../services/templateHtml/ForgotPassword.js");
const PasswordResetToken = require("../models/passwordResetToken.js");
const { generateResetToken } = require("../utils/resetToken");

const defaultOptionsSanitize = {
  allowedTags: [],
  allowedAttributes: {},
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const cleanText = (value, maxLength) =>
  sanitizeHtml(typeof value === "string" ? value : "", defaultOptionsSanitize)
    .trim()
    .slice(0, maxLength);

const getFrontUrl = () =>
  (process.env.FRONT_URL || "http://localhost:3001").replace(/\/$/, "");

const contactController = {
  sendContact: async (req, res) => {
    try {
      const name = cleanText(req.body?.name, 100);
      const email = cleanText(req.body?.email, 100).toLowerCase();
      const subject = cleanText(req.body?.subject, 150).replace(/[\r\n]+/g, " ");
      const message = cleanText(req.body?.message, 5000);

      if (!name || !email || !subject || !message) {
        return res.status(400).json({ message: "Tous les champs sont obligatoires." });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Email invalide." });
      }

      const to = process.env.CONTACT_INBOX || "contact@oboardgame.basillecorp.dev";
      if (!to) {
        return res.status(503).json({ message: "Le service de contact n'est pas configuré." });
      }

      const html = `
        <p><strong>De :</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
        <p><strong>Sujet :</strong> ${escapeHtml(subject)}</p>
        <hr/>
        <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
      `;

      await sendMail(to, `[Contact O'Boardgame] ${subject}`, html, email);
      return res.status(200).json({ message: "Message envoyé" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Impossible d'envoyer le message pour le moment.",
      });
    }
  },

  forgotPassword: async (req, res) => {
    const email = req.body?.email;
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "L'email est obligatoire." });
    }

    const currentEmail = email.trim().toLowerCase();
    if (currentEmail.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentEmail)) {
      return res.status(400).json({ message: "Email invalide." });
    }
    const neutralMessage = "Si un compte existe pour cet email, un message a été envoyé.";

    try {
      const user = await User.findOne({ where: { email: currentEmail } });
      if (!user) {
        return res.status(200).json({ message: neutralMessage });
      }

      const userId = user.id;
      await PasswordResetToken.destroy({ where: { user_id: userId } });

      const tokenGenerated = generateResetToken();
      await PasswordResetToken.create({
        user_id: userId,
        token: tokenGenerated.tokenHash,
        expiration: tokenGenerated.expiration,
      });

      const resetUrl = `${getFrontUrl()}/nouveau-mot-de-passe/${tokenGenerated.token}`;
      const htmlConfirmation = createHtmlForgotPassword(user.pseudo, resetUrl);
      await sendMail(currentEmail, "Mot de passe oublié", htmlConfirmation);

      return res.status(200).json({
        message: neutralMessage,
        ...(process.env.NODE_ENV !== "production" ? { devResetUrl: resetUrl } : {}),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Impossible de traiter la demande pour le moment.",
      });
    }
  },
};

module.exports = contactController;
