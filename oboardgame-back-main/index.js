require('dotenv').config();
const port = process.env.PORT || 8081;
const express = require('express');
const db = require( './db/db.js');
const cors = require('cors');
const app = express();
const router = require("./router/index.js");
const cookieParser = require('cookie-parser');
app.use(cookieParser());
app.use(express.json());

const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "https://oboardgame.basillecorp.dev",
    "https://oboardgame-library.vercel.app",
    process.env.FRONT_URL,
    ...(process.env.CORS_ORIGINS || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
].filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        // Autoriser les requêtes sans origine (comme les applications mobiles ou Postman)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    exposedHeaders: ["Content-Range", "X-Total-Count"],
    maxAge: 3600
};

app.use(cors(corsOptions));

// Utilisation du routeur avec le préfixe /api
app.use('/api', router);
const startServer = async () => {
    try {
        await db.sync();
        console.log("Connexion à la base de données OK !!!");
        app.listen(port, () => console.log("Serveur démarré sur le port : " + port));
    } catch (error) {
        console.error("Impossible de se connecter à la base de données:", error);
    }
};

startServer();