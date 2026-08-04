const sendMail = require("../services/contactMail.js");
require("dotenv").config();
const User = require("../models/userModel.js");
const CryptoJS = require("crypto-js");
const { v4: uuidv4 } = require("uuid");
const sanitizeHtml = require("sanitize-html");
const createHtmlForgotPassword = require("../services/templateHtml/ForgotPassword.js");
const PasswordResetToken = require("../models/passwordResetToken.js");

const defaultOptionsSanitize = {
  allowedTags: [],
  allowedAttributes: {},
};

const FRONT_URL =
  process.env.FRONT_URL || "http://localhost:3001";

const contactController = {
  sendContact: async (req, res) => {
    try {
      const name = sanitizeHtml(req.body.name || "", defaultOptionsSanitize).trim();
      const email = sanitizeHtml(
        (req.body.email || "").toLowerCase(),
        defaultOptionsSanitize
      ).trim();
      const subject = sanitizeHtml(req.body.subject || "", defaultOptionsSanitize).trim();
      const message = sanitizeHtml(req.body.message || "", defaultOptionsSanitize).trim();

      if (!name || !email || !subject || !message) {
        return res
          .status(400)
          .json({ message: "Tous les champs sont obligatoires." });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Email invalide." });
      }

      const to = process.env.EMAIL || process.env.CONTACT_INBOX || email;
      const html = `
        <p><strong>De :</strong> ${name} &lt;${email}&gt;</p>
        <p><strong>Sujet :</strong> ${subject}</p>
        <hr/>
        <p>${message.replace(/\n/g, "<br/>")}</p>
      `;

      await sendMail(to, `[Contact O'Boardgame] ${subject}`, html);
      return res.status(200).json({ message: "Message envoyé ✔" });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Impossible d'envoyer le message pour le moment." });
    }
  },

  forgotPassword: async (req, res) => {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ message: "L'email est obligatoire." });
    }

    const currentEmail = sanitizeHtml(
      String(email).toLowerCase(),
      defaultOptionsSanitize
    );

    try {
      const user = await User.findOne({ where: { email: currentEmail } });

      // Réponse neutre pour ne pas énumérer les emails
      if (!user) {
        return res.status(200).json({
          message:
            "Si un compte existe pour cet email, un message a été envoyé.",
        });
      }

      const userId = user.id;
      await PasswordResetToken.destroy({ where: { user_id: userId } });

      const tokenGenerated = contactController.generateUniqueToken();
      await PasswordResetToken.create({
        user_id: userId,
        token: tokenGenerated.token,
        expiration: tokenGenerated.expiration,
      });

      const resetUrl = `${FRONT_URL}/nouveau-mot-de-passe/${tokenGenerated.token}`;
      const htmlConfirmation = createHtmlForgotPassword(
        user.pseudo,
        resetUrl
      );

      await sendMail(currentEmail, "Mot de passe oublié", htmlConfirmation);

      return res.status(200).json({
        message:
          "Si un compte existe pour cet email, un message a été envoyé.",
        ...(process.env.NODE_ENV !== "production"
          ? { devResetUrl: resetUrl }
          : {}),
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Impossible de traiter la demande pour le moment." });
    }
  },

  generateUniqueToken: () => {
    const expirationDate = new Date(Date.now() + 60 * 60 * 1000); // 1 heure
    const hmacHash = CryptoJS.HmacSHA256(
      uuidv4(),
      process.env.HMAC_SECRET || process.env.JWT_SECRET || "dev-hmac"
    );
    return { token: hmacHash.toString(), expiration: expirationDate };
  },
};

module.exports = contactController;
