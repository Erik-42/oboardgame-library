const { UserLibrary, Boardgame } = require("../models/associations");
const {
  VALID_STATUSES,
  normalizeStatus,
} = require("../utils/libraryStatus");

const libraryController = {
  getLibrary: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);

      const libraryEntries = await UserLibrary.findAll({
        where: { user_id: userId },
        include: [{ model: Boardgame, as: "boardgame" }],
        order: [[{ model: Boardgame, as: "boardgame" }, "name", "ASC"]],
      });

      return res.status(200).json({
        message: "Bibliothèque récupérée avec succès",
        data: libraryEntries,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erreur lors de la récupération de la bibliothèque." });
    }
  },

  addGameToLibrary: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);
      const { boardgame_id, status } = req.body;
      const normalizedStatus = normalizeStatus(status);

      if (!VALID_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          message: `Statut invalide. Valeurs acceptées : ${VALID_STATUSES.join(", ")}`,
        });
      }

      const boardgame = await Boardgame.findByPk(boardgame_id);
      if (!boardgame) {
        return res.status(404).json({ message: "Jeu non trouvé." });
      }

      const existingEntry = await UserLibrary.findOne({
        where: { user_id: userId, boardgame_id },
      });
      if (existingEntry) {
        return res
          .status(409)
          .json({ message: "Ce jeu est déjà dans votre bibliothèque." });
      }

      const newLibraryEntry = await UserLibrary.create({
        user_id: userId,
        boardgame_id,
        status: normalizedStatus,
      });

      const entryWithGame = await UserLibrary.findByPk(newLibraryEntry.id, {
        include: [{ model: Boardgame, as: "boardgame" }],
      });

      return res.status(201).json({
        message: "Jeu ajouté à la bibliothèque avec succès !",
        data: entryWithGame,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erreur lors de l'ajout du jeu à la bibliothèque." });
    }
  },

  updateGameStatus: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);
      const { library_entry_id } = req.params;
      const normalizedStatus = normalizeStatus(req.body.status);

      if (!VALID_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          message: `Statut invalide. Valeurs acceptées : ${VALID_STATUSES.join(", ")}`,
        });
      }

      const libraryEntry = await UserLibrary.findOne({
        where: { id: library_entry_id, user_id: userId },
      });

      if (!libraryEntry) {
        return res
          .status(404)
          .json({ message: "Entrée de bibliothèque non trouvée." });
      }

      const updates = { status: normalizedStatus };

      if (normalizedStatus === "emprunté") {
        updates.borrower_name =
          (req.body.borrower_name && String(req.body.borrower_name).trim()) ||
          libraryEntry.borrower_name ||
          null;
        updates.borrowed_at = req.body.borrowed_at
          ? new Date(req.body.borrowed_at)
          : libraryEntry.borrowed_at || new Date();
        updates.return_at = req.body.return_at
          ? new Date(req.body.return_at)
          : libraryEntry.return_at || null;
      } else {
        updates.borrower_name = null;
        updates.borrowed_at = null;
        updates.return_at = null;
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
      return res
        .status(500)
        .json({ message: "Erreur lors de la mise à jour du statut du jeu." });
    }
  },

  removeGameFromLibrary: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);
      const { library_entry_id } = req.params;

      const libraryEntry = await UserLibrary.findOne({
        where: { id: library_entry_id, user_id: userId },
      });

      if (!libraryEntry) {
        return res
          .status(404)
          .json({ message: "Entrée de bibliothèque non trouvée." });
      }

      await libraryEntry.destroy();

      return res
        .status(200)
        .json({ message: "Jeu supprimé de la bibliothèque avec succès." });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ message: "Erreur lors de la suppression du jeu." });
    }
  },
};

module.exports = libraryController;
