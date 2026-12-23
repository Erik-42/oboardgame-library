require("dotenv").config();
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
const createHtmlWelcome = require("./templateHtml/Welcome.js");

let transporter = null;

const MAIL_FROM = process.env.MAIL_FROM || "contact@oboardgame.basillecorp.dev";

const getTransporter = () => {
  if (transporter) return transporter;
  if (!process.env.EMAIL || !process.env.MAILPASS) return null;

  transporter = nodemailer.createTransport({
    service: "gmail",
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL,
      pass: process.env.MAILPASS,
    },
    tls: { rejectUnauthorized: true },
  });
  return transporter;
};

const logoPath = path.join(__dirname, "imgs", "oboardgame.png");
const logoAttachment = fs.existsSync(logoPath)
  ? {
      filename: "oboardgame.png",
      content: fs.readFileSync(logoPath),
      cid: "logo",
    }
  : null;

/** En DEV sans EMAIL/MAILPASS, log et résout sans erreur. */
const sendMail = async (to, subject, html, cc) => {
  const mailTransporter = getTransporter();
  if (!mailTransporter) {
    if (process.env.NODE_ENV === "production") {
      const error = new Error("Configuration SMTP manquante.");
      error.code = "MAIL_NOT_CONFIGURED";
      throw error;
    }
    console.log("[mail:dev]", { to, cc, subject });
    return { messageId: "dev-mock", accepted: [to, ...(cc ? [cc] : [])] };
  }

  return mailTransporter.sendMail({
    from: process.env.EMAIL,
    to,
    cc,
    subject,
    html,
    attachments: logoAttachment ? [logoAttachment] : [],
  });
};

/** Envoie un mail de bienvenue après la création d'un compte.
 * En DEV sans SMTP, log et résout sans erreur. */
const sendWelcomeMail = async (to, pseudo) => {
  const html = createHtmlWelcome(pseudo);
  const mailTransporter = getTransporter();
  if (!mailTransporter) {
    if (process.env.NODE_ENV === "production") {
      const error = new Error("Configuration SMTP manquante.");
      error.code = "MAIL_NOT_CONFIGURED";
      throw error;
    }
    console.log("[mail:dev:welcome]", { to, subject: "Bienvenue sur O'Boardgame Library" });
    return { messageId: "dev-mock-welcome", accepted: [to] };
  }

  return mailTransporter.sendMail({
    from: MAIL_FROM,
    to,
    subject: "Bienvenue sur O'Boardgame Library",
    html,
    attachments: logoAttachment ? [logoAttachment] : [],
  });
};

module.exports = { sendMail, sendWelcomeMail };
