const { Note, Boardgame } = require("../models/associations");

const noteController = {
  listForUser: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);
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
      const userId = parseInt(req.user.id, 10);
      const boardgameId = parseInt(req.params.boardgameId, 10);
      const note = await Note.findOne({
        where: { user_id: userId, boardgame_id: boardgameId },
        include: [{ model: Boardgame, as: "boardgame" }],
      });
      // Soft : pas de note = 200 + data null (évite un 404 bruyant côté front)
      if (!note) {
        return res.status(200).json({ message: "Aucune note pour ce jeu.", data: null });
      }
      return res.status(200).json({ message: "Note trouvée", data: note });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la récupération de la note." });
    }
  },

  upsert: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);
      const boardgameId = parseInt(req.params.boardgameId, 10);
      const rating = parseInt(req.body.rating, 10);
      const comment = req.body.comment != null ? String(req.body.comment).trim() : null;

      if (!boardgameId || Number.isNaN(rating) || rating < 1 || rating > 10) {
        return res.status(400).json({
          message: "Note invalide : rating entre 1 et 10 requis.",
        });
      }

      const boardgame = await Boardgame.findByPk(boardgameId);
      if (!boardgame) {
        return res.status(404).json({ message: "Jeu non trouvé." });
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
      return res.status(500).json({ message: "Erreur lors de l'enregistrement de la note." });
    }
  },

  remove: async (req, res) => {
    try {
      const userId = parseInt(req.user.id, 10);
      const boardgameId = parseInt(req.params.boardgameId, 10);
      const note = await Note.findOne({
        where: { user_id: userId, boardgame_id: boardgameId },
      });
      if (!note) {
        return res.status(404).json({ message: "Note non trouvée." });
      }
      await note.destroy();
      return res.status(200).json({ message: "Note supprimée" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erreur lors de la suppression de la note." });
    }
  },
};

module.exports = noteController;
