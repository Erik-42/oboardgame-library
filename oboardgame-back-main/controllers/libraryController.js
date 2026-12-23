const { UserLibrary, Boardgame, Note } = require("../models/associations");
const {
  VALID_STATUSES,
  normalizeStatus,
} = require("../utils/libraryStatus");

const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object || {}, key);

const parseId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const parsePagination = (query) => {
  const limit = Math.min(Math.max(Number(query.limit) || 50, 1), 100);
  const offset = Math.max(Number(query.offset) || 0, 0);
  return { limit, offset };
};

const parseDateInput = (value) => {
  if (value === null || value === "") return null;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
      ? date
      : undefined;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const toUtcDay = (date) => date.toISOString().slice(0, 10);

const getLoanValues = (body, current = {}, isCreate = false) => {
  let borrowerName = current.borrower_name || null;
  if (isCreate || hasOwn(body, "borrower_name")) {
    if (typeof body.borrower_name !== "string" || !body.borrower_name.trim()) {
      return { error: "L'emprunteur est requis pour un prêt." };
    }
    borrowerName = body.borrower_name.trim();
  }
  if (!borrowerName || borrowerName.length > 100) {
    return { error: "Le nom de l'emprunteur doit contenir entre 1 et 100 caractères." };
  }

  let borrowedAt = current.borrowed_at ? new Date(current.borrowed_at) : null;
  if (hasOwn(body, "borrowed_at")) {
    borrowedAt = parseDateInput(body.borrowed_at);
    if (borrowedAt === undefined) return { error: "La date du prêt est invalide." };
  }
  if (!borrowedAt && (isCreate || current.status !== "emprunté")) {
    borrowedAt = new Date();
  }
  if (!borrowedAt || Number.isNaN(borrowedAt.getTime())) {
    return { error: "La date du prêt est invalide." };
  }

  let returnAt = current.return_at ? new Date(current.return_at) : null;
  if (hasOwn(body, "return_at")) {
    returnAt = parseDateInput(body.return_at);
    if (returnAt === undefined) return { error: "La date de retour est invalide." };
  }
  if (returnAt && toUtcDay(returnAt) < toUtcDay(borrowedAt)) {
    return { error: "La date de retour ne peut pas précéder la date du prêt." };
  }

  return {
    values: {
      borrower_name: borrowerName,
      borrowed_at: borrowedAt,
      return_at: returnAt,
    },
  };
};

const libraryController = {
  getLibrary: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });

      const { limit, offset } = parsePagination(req.query);

      const [libraryResult, notes] = await Promise.all([
        UserLibrary.findAndCountAll({
          where: { user_id: userId },
          include: [{ model: Boardgame, as: "boardgame" }],
          order: [[{ model: Boardgame, as: "boardgame" }, "name", "ASC"]],
          limit,
          offset,
        }),
        Note.findAll({
          where: { user_id: userId },
          attributes: ["boardgame_id", "rating", "comment", "updated_at"],
        }),
      ]);

      const libraryEntries = libraryResult.rows;
      const notesByBoardgameId = new Map(
        notes.map((note) => [note.boardgame_id, note])
      );

      const data = libraryEntries.map((entry) => {
        const plain = entry.toJSON();
        const note = notesByBoardgameId.get(plain.boardgame_id);
        return {
          ...plain,
          rating: note?.rating ?? null,
          comment: note?.comment ?? null,
        };
      });

      res.set({
        "Content-Range": `library ${offset + 1}-${Math.min(offset + limit, libraryResult.count)}/${libraryResult.count}`,
        "X-Total-Count": String(libraryResult.count),
      });
      return res.status(200).json({
        message: "Bibliothèque récupérée avec succès",
        data,
        pagination: {
          limit,
          offset,
          total: libraryResult.count,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération de la bibliothèque." });
    }
  },

  addGameToLibrary: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      const boardgameId = parseId(req.body?.boardgame_id);
      const normalizedStatus = normalizeStatus(req.body?.status ?? "possédé");
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      if (!boardgameId) return res.status(400).json({ message: "Identifiant du jeu invalide." });
      if (!VALID_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          message: `Statut invalide. Valeurs acceptées : ${VALID_STATUSES.join(", ")}`,
        });
      }

      const boardgame = await Boardgame.findByPk(boardgameId);
      if (!boardgame) return res.status(404).json({ message: "Jeu non trouvé." });

      const existingEntry = await UserLibrary.findOne({
        where: { user_id: userId, boardgame_id: boardgameId },
        include: [{ model: Boardgame, as: "boardgame" }],
      });
      if (existingEntry) {
        return res.status(200).json({
          message: "Ce jeu est déjà dans votre bibliothèque.",
          existing: true,
          data: existingEntry,
        });
      }

      let loanValues = {
        borrower_name: null,
        borrowed_at: null,
        return_at: null,
      };
      if (normalizedStatus === "emprunté") {
        const loan = getLoanValues(req.body, {}, true);
        if (loan.error) return res.status(400).json({ message: loan.error });
        loanValues = loan.values;
      }

      const newLibraryEntry = await UserLibrary.create({
        user_id: userId,
        boardgame_id: boardgameId,
        status: normalizedStatus,
        ...loanValues,
      });

      const entryWithGame = await UserLibrary.findByPk(newLibraryEntry.id, {
        include: [{ model: Boardgame, as: "boardgame" }],
      });
      return res.status(201).json({
        message: "Jeu ajouté à la bibliothèque avec succès !",
        existing: false,
        data: entryWithGame,
      });
    } catch (error) {
      console.error(error);
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ message: "Ce jeu est déjà dans votre bibliothèque." });
      }
      return res.status(500).json({ message: "Erreur lors de l'ajout du jeu à la bibliothèque." });
    }
  },

  updateGameStatus: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      const libraryEntryId = parseId(req.params.library_entry_id);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      if (!libraryEntryId) return res.status(400).json({ message: "Identifiant de bibliothèque invalide." });
      if (!hasOwn(req.body, "status") || req.body.status == null || req.body.status === "") {
        return res.status(400).json({ message: "Le statut est obligatoire." });
      }

      const normalizedStatus = normalizeStatus(req.body.status);
      if (!VALID_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          message: `Statut invalide. Valeurs acceptées : ${VALID_STATUSES.join(", ")}`,
        });
      }

      const libraryEntry = await UserLibrary.findOne({
        where: { id: libraryEntryId, user_id: userId },
      });
      if (!libraryEntry) {
        return res.status(404).json({ message: "Entrée de bibliothèque non trouvée." });
      }

      let updates;
      if (normalizedStatus === "emprunté") {
        const loan = getLoanValues(req.body, libraryEntry, false);
        if (loan.error) return res.status(400).json({ message: loan.error });
        updates = { status: normalizedStatus, ...loan.values };
      } else {
        updates = {
          status: normalizedStatus,
          borrower_name: null,
          borrowed_at: null,
          return_at: null,
        };
      }

      await libraryEntry.update(updates);
      const updated = await UserLibrary.findByPk(libraryEntry.id, {
        include: [{ model: Boardgame, as: "boardgame" }],
      });
      return res.status(200).json({
        message: "Statut du jeu mis à jour avec succès.",
        data: updated,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la mise à jour du statut du jeu." });
    }
  },

  removeGameFromLibrary: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      const libraryEntryId = parseId(req.params.library_entry_id);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      if (!libraryEntryId) return res.status(400).json({ message: "Identifiant de bibliothèque invalide." });

      const libraryEntry = await UserLibrary.findOne({
        where: { id: libraryEntryId, user_id: userId },
      });
      if (!libraryEntry) {
        return res.status(404).json({ message: "Entrée de bibliothèque non trouvée." });
      }

      await libraryEntry.destroy();
      return res.status(200).json({ message: "Jeu supprimé de la bibliothèque avec succès." });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la suppression du jeu." });
    }
  },

  getWishlist: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });

      const { limit, offset } = parsePagination(req.query);

      const [libraryResult] = await Promise.all([
        UserLibrary.findAndCountAll({
          where: { user_id: userId, status: "souhaité" },
          include: [{ model: Boardgame, as: "boardgame" }],
          order: [[{ model: Boardgame, as: "boardgame" }, "name", "ASC"]],
          limit,
          offset,
        }),
      ]);

      const libraryEntries = libraryResult.rows;
      const data = libraryEntries.map((entry) => {
        const plain = entry.toJSON();
        return {
          ...plain,
          status: plain.status || 'souhaité',
        };
      });

      res.set({
        "Content-Range": `wishlist ${offset + 1}-${Math.min(offset + limit, libraryResult.count)}/${libraryResult.count}`,
        "X-Total-Count": String(libraryResult.count),
      });
      return res.status(200).json({
        message: "Wishlist récupérée avec succès",
        data,
        pagination: {
          limit,
          offset,
          total: libraryResult.count,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération de la wishlist." });
    }
  },
};

module.exports = libraryController;
