require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { execSync } = require("child_process");
const db = require("./db/db.js");
const router = require("./router/index.js");
const validateEnv = require("./utils/validateEnv");
const asyncHandler = require("./middleware/asyncHandler");
const validateSchema = require("./utils/validateSchema");

const app = express();
const port = process.env.PORT || 8081;

app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));

const allowedOrigins = [
  ...(process.env.NODE_ENV === "production"
    ? []
    : [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
      ]),
  process.env.FRONT_URL,
  ...(process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (!allowedOrigins.includes(origin)) {
      const error = new Error("Origine CORS non autorisée.");
      error.status = 403;
      return callback(error);
    }
    return callback(null, true);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Content-Range", "X-Total-Count"],
  maxAge: 3600,
};

app.use(cors(corsOptions));

app.get(
  "/api/health",
  asyncHandler(async (req, res) => {
    await db.authenticate();
    return res.status(200).json({ status: "ok" });
  })
);
app.use("/api", router);

app.use("/api", (req, res) => {
  return res.status(404).json({ message: "Route API introuvable." });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);

  const status = error.status || (error.type === "entity.parse.failed" ? 400 : 500);
  const message = status >= 500 ? "Erreur interne du serveur." : error.message;
  return res.status(status).json({ message });
});

const startServer = async () => {
  validateEnv();

  // Appliquer les migrations de schéma versionnées au démarrage.
  // En production, exécuter `npm run migrate` avant le redémarrage après une sauvegarde.
  if (process.env.SKIP_MIGRATIONS !== "true") {
    try {
      execSync("node scripts/migrate.js", { stdio: "inherit" });
    } catch (error) {
      console.error("Échec des migrations de schéma :", error.message);
      process.exitCode = 1;
      return;
    }
  }

  if (process.env.DB_SYNC === "true" && process.env.NODE_ENV !== "production") {
    await db.authenticate();
    console.warn(
      "ATTENTION : DB_SYNC=true est déprécié. Utilisez uniquement les migrations versionnées (npm run migrate)."
    );
  } else {
    await db.authenticate();
  }
  await validateSchema(db);

  return app.listen(port, () => {
    console.log(`Serveur démarré sur le port : ${port}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Impossible de démarrer l'API:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
