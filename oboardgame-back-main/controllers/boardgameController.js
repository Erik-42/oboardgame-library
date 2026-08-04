const { Sequelize } = require("../db/db");
const { Boardgame } = require("../models/associations");
const log4js = require("log4js");
const {
  buildBoardgamePayload,
  validateBoardgamePayload,
} = require("../utils/boardgamePayload");
const { buildBoardgameFilters } = require("../utils/boardgameFilters");
const randomSelection = require("../services/randomSelection");

log4js.configure({
  appenders: { logger: { type: "file", filename: "logger.log" } },
  categories: { default: { appenders: ["logger"], level: "debug" } },
  disableClustering: true,
});

const boardgameController = {
  read: async (req, res) => {
    try {
      const where = buildBoardgameFilters(req.query || {});
      const boardgames = await Boardgame.findAll({
        where,
        attributes: { exclude: ["createdAt", "updatedAt"] },
        order: [["name", "ASC"]],
      });
      return res.status(200).json({ message: "Success", data: boardgames });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Echec", error: error.message });
    }
  },

  random: async (req, res) => {
    try {
      const where = buildBoardgameFilters(req.query || {});
      const boardgames = await Boardgame.findAll({ where });
      const picked = randomSelection(boardgames);
      if (!picked) {
        return res.status(404).json({ message: "Aucun jeu disponible." });
      }
      return res.status(200).json({ message: "Success", data: picked });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur sélection aléatoire." });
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
        return res.status(401).json({
          message:
            "Ce jeu est déjà présent dans la base de données, tu ne peux pas créer de doublon !",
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
        newBoardgame,
        data: newBoardgame,
      });
    } catch (error) {
      console.log(error);
      return res.status(401).json({ message: "Jeu non crée" });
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
      console.log(error);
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
