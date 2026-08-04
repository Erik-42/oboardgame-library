require("dotenv").config();
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

const hasMailConfig = Boolean(process.env.EMAIL && process.env.MAILPASS);

const transporter = hasMailConfig
  ? nodemailer.createTransport({
      service: "gmail",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL,
        pass: process.env.MAILPASS,
      },
      tls: { rejectUnauthorized: false },
    })
  : null;

const logoPath = path.join(__dirname, "imgs", "oboardgame.png");
const logoAttachment = fs.existsSync(logoPath)
  ? {
      filename: "oboardgame.png",
      content: fs.readFileSync(logoPath),
      cid: "logo",
    }
  : null;

/**
 * Envoie un mail. En DEV sans EMAIL/MAILPASS, log et résout sans erreur.
 */
const sendMail = async (to, subject, html) => {
  if (!transporter) {
    console.log("[mail:dev]", { to, subject, htmlPreview: String(html).slice(0, 120) });
    return { messageId: "dev-mock", accepted: [to] };
  }

  const mailOptions = {
    from: process.env.EMAIL,
    to,
    subject,
    html,
    attachments: logoAttachment ? [logoAttachment] : [],
  };
  return transporter.sendMail(mailOptions);
};

module.exports = sendMail;
