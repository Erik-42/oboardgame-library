const { Note, Boardgame, UserLibrary } = require("../models/associations");

const parseId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const noteController = {
  listForUser: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      const notes = await Note.findAll({
        where: { user_id: userId },
        include: [{ model: Boardgame, as: "boardgame" }],
        order: [["updated_at", "DESC"]],
      });
      return res.status(200).json({ message: "Notes récupérées", data: notes });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération des notes." });
    }
  },

  getByBoardgame: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      const boardgameId = parseId(req.params.boardgameId);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      if (!boardgameId) return res.status(400).json({ message: "Identifiant du jeu invalide." });

      const note = await Note.findOne({
        where: { user_id: userId, boardgame_id: boardgameId },
        include: [{ model: Boardgame, as: "boardgame" }],
      });
      return res.status(200).json({
        message: note ? "Note trouvée" : "Aucune note pour ce jeu.",
        data: note || null,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération de la note." });
    }
  },

  upsert: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      const boardgameId = parseId(req.params.boardgameId);
      const rating = Number(req.body?.rating);
      const comment = req.body?.comment == null
        ? null
        : String(req.body.comment).trim().slice(0, 5000);

      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      if (!boardgameId || !Number.isInteger(rating) || rating < 1 || rating > 10) {
        return res.status(400).json({ message: "Note invalide : rating entier entre 1 et 10 requis." });
      }

      const [boardgame, libraryEntry] = await Promise.all([
        Boardgame.findByPk(boardgameId),
        UserLibrary.findOne({ where: { user_id: userId, boardgame_id: boardgameId } }),
      ]);
      if (!boardgame) return res.status(404).json({ message: "Jeu non trouvé." });
      if (!libraryEntry) {
        return res.status(403).json({ message: "Ajoute ce jeu à ta bibliothèque pour le noter." });
      }

      let note = await Note.findOne({
        where: { user_id: userId, boardgame_id: boardgameId },
      });
      if (note) {
        await note.update({ rating, comment });
      } else {
        note = await Note.create({
          user_id: userId,
          boardgame_id: boardgameId,
          rating,
          comment,
        });
      }

      const full = await Note.findByPk(note.id, {
        include: [{ model: Boardgame, as: "boardgame" }],
      });
      return res.status(200).json({ message: "Note enregistrée", data: full });
    } catch (error) {
      console.error(error);
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ message: "Une note existe déjà pour ce jeu." });
      }
      return res.status(500).json({ message: "Erreur lors de l'enregistrement de la note." });
    }
  },

  remove: async (req, res) => {
    try {
      const userId = parseId(req.user.id);
      const boardgameId = parseId(req.params.boardgameId);
      if (!userId) return res.status(401).json({ message: "Utilisateur invalide." });
      if (!boardgameId) return res.status(400).json({ message: "Identifiant du jeu invalide." });

      const note = await Note.findOne({
        where: { user_id: userId, boardgame_id: boardgameId },
      });
      if (!note) return res.status(404).json({ message: "Note non trouvée." });
      await note.destroy();
      return res.status(200).json({ message: "Note supprimée" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la suppression de la note." });
    }
  },
};

module.exports = noteController;
