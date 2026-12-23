const validateEnv = (env = process.env) => {
  const errors = [];
  const isProduction = env.NODE_ENV === "production";
  const cookieSameSite = String(env.COOKIE_SAME_SITE || "")
    .trim()
    .toLowerCase();

  if (
    env.COOKIE_SAME_SITE &&
    !["strict", "lax", "none"].includes(cookieSameSite)
  ) {
    errors.push("COOKIE_SAME_SITE doit valoir strict, lax ou none.");
  }

  if (!env.JWT_SECRET) {
    errors.push("JWT_SECRET est requis.");
  } else if (isProduction && env.JWT_SECRET.length < 32) {
    errors.push("JWT_SECRET doit contenir au moins 32 caractères en production.");
  }

  if (isProduction) {
    if (env.USE_MOCK_AUTH === "true") {
      errors.push("USE_MOCK_AUTH doit être désactivé en production.");
    }
    if (cookieSameSite === "none") {
      errors.push(
        "COOKIE_SAME_SITE=none est refusé sans protection CSRF ; servez le front et l'API sur le même site."
      );
    }

    [
      ["PGDATABASE", "PGDATABASE est requis en production."],
      ["PGUSER", "PGUSER est requis en production."],
      ["PGPASSWORD", "PGPASSWORD est requis en production."],
      ["FRONT_URL", "FRONT_URL est requis en production."],
      ["EMAIL", "EMAIL est requis en production pour les emails."],
      ["MAILPASS", "MAILPASS est requis en production pour les emails."],
      ["CONTACT_INBOX", "CONTACT_INBOX est requis en production pour le contact."],
    ].forEach(([key, message]) => {
      if (!env[key]) errors.push(message);
    });
  }

  if (errors.length) {
    const error = new Error(`Configuration invalide: ${errors.join(" ")}`);
    error.code = "ENV_INVALID";
    throw error;
  }

  return true;
};

module.exports = validateEnv;
