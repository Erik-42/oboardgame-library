const { Sequelize } = require("../db/db");
const { Boardgame } = require("../models/associations");
const {
  buildBoardgamePayload,
  validateBoardgamePayload,
} = require("../utils/boardgamePayload");
const { buildBoardgameFilters } = require("../utils/boardgameFilters");
const randomSelection = require("../services/randomSelection");
const bggClient = require("../services/bggClient");
const bggCatalog = require("../services/bggCatalog");
const catalogueSources = require("../services/catalogueSources");

const parsePagination = (query) => {
  const limit = Math.min(Math.max(Number(query.limit) || 50, 1), 100);
  const offset = Math.max(Number(query.offset) || 0, 0);
  return { limit, offset };
};

const readLocal = async (query) => {
  const where = buildBoardgameFilters(query || {});
  const { limit, offset } = parsePagination(query);
  const { rows, count } = await Boardgame.findAndCountAll({
    where,
    attributes: { exclude: ["createdAt", "updatedAt"] },
    order: [["name", "ASC"]],
    limit,
    offset,
  });
  return { rows, count, limit, offset };
};

const parseId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const paginateArray = (items, query) => {
  const { limit, offset } = parsePagination(query);
  const count = items.length;
  const rows = items.slice(offset, offset + limit);
  return {
    rows,
    count,
    limit,
    offset,
    pagination: {
      limit,
      offset,
      total: count,
    },
  };
};

const boardgameController = {
  read: async (req, res) => {
    try {
      const query = req.query || {};
      const forceLocal = query.source === "local";
      const requestedSource = query.source || null;
      const preferBgg = bggClient.isEnabled() && !forceLocal;

      // Recherche dans une source externe spécifique (BGG, myludo, etc.)
      if (requestedSource && requestedSource !== "local" && requestedSource !== "all") {
        try {
          const games = await catalogueSources.searchInSource(requestedSource, query);
          const paginated = paginateArray(games, query);
          res.set({
            "Content-Range": `boardgames ${paginated.offset + 1}-${Math.min(paginated.offset + paginated.limit, paginated.count)}/${paginated.count}`,
            "X-Total-Count": String(paginated.count),
          });
          return res.status(200).json({
            message: "Success",
            source: requestedSource,
            data: paginated.rows,
            pagination: paginated.pagination,
          });
        } catch (sourceError) {
          console.error(`Catalogue source ${requestedSource}:`, sourceError.message);
          if (sourceError.code === "SOURCE_NO_API") {
            return res.status(501).json({
              message: sourceError.message,
              source: requestedSource,
              data: [],
            });
          }
          if (sourceError.code === "BGG_NOT_CONFIGURED") {
            return res.status(503).json({
              message: sourceError.message,
              source: requestedSource,
              data: [],
            });
          }
          return res.status(500).json({
            message: `Erreur lors de la recherche dans ${requestedSource}.`,
            source: requestedSource,
            data: [],
          });
        }
      }

      // Recherche dans toutes les sources activées (source=all)
      if (requestedSource === "all") {
        const allGames = [];
        const sources = catalogueSources.listSources().filter((s) => s.enabled);
        for (const src of sources) {
          try {
            const games = await catalogueSources.searchInSource(src.key, query);
            allGames.push(...games.map((g) => ({ ...g, _source: src.label })));
          } catch (e) {
            console.error(`Source ${src.label}:`, e.message);
          }
        }
        // Déduplication par bgg_id ou name
        const seen = new Set();
        const uniqueGames = allGames.filter((g) => {
          const key = g.bgg_id || g.name?.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        const paginated = paginateArray(uniqueGames, query);
        res.set({
          "Content-Range": `boardgames ${paginated.offset + 1}-${Math.min(paginated.offset + paginated.limit, paginated.count)}/${paginated.count}`,
          "X-Total-Count": String(paginated.count),
        });
        return res.status(200).json({
          message: "Success",
          source: "all",
          data: paginated.rows,
          pagination: paginated.pagination,
        });
      }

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
            warning: "Catalogue BoardGameGeek indisponible, catalogue local utilisé.",
            data: local,
          });
        }
      }

      const boardgames = await readLocal(query);
      res.set({
        "Content-Range": `boardgames ${boardgames.offset + 1}-${Math.min(boardgames.offset + boardgames.limit, boardgames.count)}/${boardgames.count}`,
        "X-Total-Count": String(boardgames.count),
      });
      return res.status(200).json({
        message: "Success",
        source: "local",
        data: boardgames.rows,
        pagination: {
          limit: boardgames.limit,
          offset: boardgames.offset,
          total: boardgames.count,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Echec lors de la récupération du catalogue" });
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
      const message =
        status === 404
          ? "Jeu introuvable ou identifiant BoardGameGeek invalide."
          : status === 503
            ? "BoardGameGeek n'est pas configuré ou indisponible."
            : "Erreur lors de l'import BoardGameGeek.";
      return res.status(status).json({ message });
    }
  },

  listSources: async (req, res) => {
    try {
      const sources = catalogueSources.listSources();
      return res.status(200).json({
        message: "Sources de catalogue disponibles",
        data: sources,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération des sources." });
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
      const id = parseId(req.params.id);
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
      const bggId = parseId(req.params.bggId);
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
      // L'identifiant BGG est uniquement défini par l'import BGG authentifié.
      delete payload.bgg_id;
      const validation = validateBoardgamePayload(payload);
      if (!validation.ok) {
        return res.status(400).json({ message: validation.message });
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

      return res.status(201).json({
        message: `Jeu ${newBoardgame.dataValues.name} ajouté à la liste des jeux`,
        existing: false,
        newBoardgame,
        data: newBoardgame,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Jeu non créé" });
    }
  },

  update: async (req, res) => {
    try {
      const boardgameId = parseId(req.params.id);
      if (!boardgameId) {
        return res.status(400).json({ message: "Identifiant invalide." });
      }

      const allowedFields = [
        "name",
        "player_min",
        "player_max",
        "min_players",
        "max_players",
        "time",
        "playtime",
        "age",
        "type",
        "description",
        "image",
        "thumbnail",
        "bgg_id",
      ];
      const hasAllowedInput = allowedFields.some((field) =>
        Object.prototype.hasOwnProperty.call(req.body || {}, field)
      );
      if (!hasAllowedInput) {
        return res.status(400).json({ message: "Aucun champ modifiable fourni." });
      }

      const boardgameToUpdate = await Boardgame.findByPk(boardgameId);
      if (!boardgameToUpdate) {
        return res.status(404).json({ message: "Pas de jeu existant avec cet identifiant" });
      }

      const input = { ...(req.body || {}) };
      if (
        Object.prototype.hasOwnProperty.call(input, "min_players") &&
        !Object.prototype.hasOwnProperty.call(input, "player_min")
      ) {
        input.player_min = input.min_players;
      }
      if (
        Object.prototype.hasOwnProperty.call(input, "max_players") &&
        !Object.prototype.hasOwnProperty.call(input, "player_max")
      ) {
        input.player_max = input.max_players;
      }
      if (
        Object.prototype.hasOwnProperty.call(input, "playtime") &&
        !Object.prototype.hasOwnProperty.call(input, "time")
      ) {
        input.time = input.playtime;
      }

      const payload = buildBoardgamePayload({
        ...boardgameToUpdate.toJSON(),
        ...input,
      });
      const validation = validateBoardgamePayload(payload);
      if (!validation.ok) {
        return res.status(400).json({ message: validation.message });
      }

      await boardgameToUpdate.update(payload);
      return res.status(200).json({
        message: "Mise à jour du jeu effectuée",
        boardgameToUpdate,
        data: boardgameToUpdate,
      });
    } catch (error) {
      console.error(error);
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ message: "Ce jeu ou cet identifiant BGG existe déjà." });
      }
      return res.status(500).json({ message: "Echec de la mise à jour" });
    }
  },

  delete: async (req, res) => {
    try {
      const boardgameId = parseId(req.params.id);
      if (!boardgameId) {
        return res.status(400).json({ message: "Identifiant invalide." });
      }

      const boardgameToDelete = await Boardgame.findByPk(boardgameId);
      if (!boardgameToDelete) {
        return res.status(404).json({ message: "Jeu non existant" });
      }
      await boardgameToDelete.destroy();
      return res.status(200).json({
        message: `Jeu ${boardgameToDelete.dataValues.name} supprimé`,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Echec de la suppression du jeu" });
    }
  },
};

module.exports = boardgameController;
