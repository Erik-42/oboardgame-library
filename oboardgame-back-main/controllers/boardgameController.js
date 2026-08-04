const { Sequelize } = require("../db/db");
const { Boardgame } = require("../models/associations");
const log4js = require("log4js");
const {
  buildBoardgamePayload,
  validateBoardgamePayload,
} = require("../utils/boardgamePayload");
const { buildBoardgameFilters } = require("../utils/boardgameFilters");
const randomSelection = require("../services/randomSelection");
const bggClient = require("../services/bggClient");
const bggCatalog = require("../services/bggCatalog");

log4js.configure({
  appenders: { logger: { type: "file", filename: "logger.log" } },
  categories: { default: { appenders: ["logger"], level: "debug" } },
  disableClustering: true,
});

const readLocal = async (query) => {
  const where = buildBoardgameFilters(query || {});
  return Boardgame.findAll({
    where,
    attributes: { exclude: ["createdAt", "updatedAt"] },
    order: [["name", "ASC"]],
  });
};

const boardgameController = {
  read: async (req, res) => {
    try {
      const query = req.query || {};
      const forceLocal = query.source === "local";
      const preferBgg = bggClient.isEnabled() && !forceLocal;

      if (preferBgg) {
        try {
          const games = await bggCatalog.catalogueFromBgg(query);
          return res.status(200).json({
            message: "Success",
            source: query.q ? "bgg-search" : "bgg-hot",
            data: games,
          });
        } catch (bggError) {
          console.error("BGG catalogue fallback local:", bggError.message);
          const local = await readLocal(query);
          return res.status(200).json({
            message: "Success",
            source: "local-fallback",
            warning: bggError.message,
            data: local,
          });
        }
      }

      const boardgames = await readLocal(query);
      return res.status(200).json({
        message: "Success",
        source: "local",
        data: boardgames,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Echec", error: error.message });
    }
  },

  importFromBgg: async (req, res) => {
    try {
      if (!bggClient.isEnabled()) {
        return res.status(503).json({
          message:
            "BoardGameGeek non configuré. Ajoutez BGG_TOKEN dans le .env (jeton Applications BGG).",
        });
      }

      const bggId = req.body?.bgg_id || req.params?.bggId;
      const boardgame = await bggCatalog.importByBggId(bggId);
      return res.status(201).json({
        message: `Jeu importé depuis BoardGameGeek`,
        data: boardgame,
      });
    } catch (error) {
      console.error(error);
      const status =
        error.code === "BGG_NOT_FOUND" || error.code === "BGG_INVALID_ID"
          ? 404
          : error.code === "BGG_UNAUTHORIZED" || error.code === "BGG_TOKEN_MISSING"
            ? 503
            : 500;
      return res.status(status).json({ message: error.message });
    }
  },

  random: async (req, res) => {
    try {
      if (bggClient.isEnabled() && req.query?.source !== "local") {
        try {
          const games = await bggCatalog.catalogueFromBgg(req.query || {});
          const picked = randomSelection(games);
          if (picked) {
            return res.status(200).json({
              message: "Success",
              source: "bgg",
              data: picked,
            });
          }
        } catch (bggError) {
          console.error("BGG random fallback:", bggError.message);
        }
      }

      const where = buildBoardgameFilters(req.query || {});
      const boardgames = await Boardgame.findAll({ where });
      const picked = randomSelection(boardgames);
      if (!picked) {
        return res.status(404).json({ message: "Aucun jeu disponible." });
      }
      return res.status(200).json({ message: "Success", source: "local", data: picked });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur sélection aléatoire." });
    }
  },

  readOne: async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (!id) {
        return res.status(400).json({ message: "Identifiant invalide." });
      }

      const boardgame = await Boardgame.findByPk(id);
      if (!boardgame) {
        return res.status(404).json({ message: "Jeu introuvable." });
      }

      return res.status(200).json({
        message: "Success",
        source: "local",
        data: boardgame,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération du jeu." });
    }
  },

  readOneByBggId: async (req, res) => {
    try {
      const bggId = parseInt(req.params.bggId, 10);
      if (!bggId) {
        return res.status(400).json({ message: "Identifiant BGG invalide." });
      }

      const local = await Boardgame.findOne({ where: { bgg_id: bggId } });
      if (local) {
        return res.status(200).json({
          message: "Success",
          source: "local",
          data: local,
        });
      }

      if (!bggClient.isEnabled()) {
        return res.status(404).json({
          message: "Jeu introuvable en local et BoardGameGeek non configuré.",
        });
      }

      const [mapped] = await bggCatalog.getThingsCached([bggId]);
      if (!mapped) {
        return res.status(404).json({ message: "Jeu introuvable sur BoardGameGeek." });
      }

      return res.status(200).json({
        message: "Success",
        source: "bgg",
        data: mapped,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération du jeu." });
    }
  },

  create: async (req, res) => {
    try {
      const payload = buildBoardgamePayload(req.body || {});
      const validation = validateBoardgamePayload(payload);
      if (!validation.ok) {
        return res.status(401).json({ message: validation.message });
      }

      const boardgame = await Boardgame.findOne({
        where: Sequelize.where(
          Sequelize.fn("lower", Sequelize.col("name")),
          Sequelize.fn("lower", payload.name)
        ),
      });

      if (boardgame) {
        return res.status(200).json({
          message: `Jeu ${boardgame.name} déjà présent dans le catalogue`,
          existing: true,
          newBoardgame: boardgame,
          data: boardgame,
        });
      }

      const newBoardgame = await Boardgame.create(payload);
      const currentUser = req.user?.pseudo || "inconnu";
      const logger = log4js.getLogger();
      logger.level = "debug";
      logger.debug(
        `L'utilisateur ${currentUser} à créé le jeu "${newBoardgame.dataValues.name}", dont l'id est ${newBoardgame.dataValues.id}`
      );

      return res.status(201).json({
        message: `Jeu ${newBoardgame.dataValues.name} ajouté à la liste des jeux`,
        existing: false,
        newBoardgame,
        data: newBoardgame,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Jeu non créé", error: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const { ...fieldToUpdate } = req.body;
      const boardgameId = parseInt(req.params.id, 10);
      const boardgameToUpdate = await Boardgame.findByPk(boardgameId);
      if (!boardgameToUpdate) {
        return res
          .status(401)
          .json({ message: "Pas de jeu existant avec cet identifiant" });
      }
      await boardgameToUpdate.update(fieldToUpdate);
      return res
        .status(201)
        .json({ message: "Mise à jour du jeu effectuée", boardgameToUpdate });
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: "Echec de la mise à jour" });
    }
  },

  delete: async (req, res) => {
    const boardgameId = parseInt(req.params.id, 10);
    const boardgameToDelete = await Boardgame.findByPk(boardgameId);
    if (!boardgameToDelete) {
      return res.status(401).json({ message: "Jeu non existant" });
    }
    await boardgameToDelete.destroy();
    res
      .status(201)
      .json({ message: `Jeu ${boardgameToDelete.dataValues.name} supprimé` });
  },
};

module.exports = boardgameController;
