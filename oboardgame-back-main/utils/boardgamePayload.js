const sanitizeHtml = require("sanitize-html");

const defaultOptionsSanitize = {
  allowedTags: [],
  allowedAttributes: {},
};

/**
 * Mappe le body front/API vers les colonnes Sequelize boardgame.
 */
const buildBoardgamePayload = (body = {}) => {
  const name = sanitizeHtml(body.name || "", defaultOptionsSanitize);
  const player_min = parseInt(body.player_min ?? body.min_players, 10);
  const player_max = parseInt(body.player_max ?? body.max_players, 10);
  const time = parseInt(body.time ?? body.playtime, 10);
  const age = parseInt(body.age, 10);
  const type = body.type;

  return { name, player_min, player_max, time, age, type };
};

const validateBoardgamePayload = (payload) => {
  if (!payload.name) {
    return { ok: false, message: "Tu as oublié le nom du jeu !" };
  }
  if (
    Number.isNaN(payload.player_min) ||
    Number.isNaN(payload.player_max) ||
    Number.isNaN(payload.time) ||
    Number.isNaN(payload.age) ||
    !payload.type
  ) {
    return { ok: false, message: "Merci de remplir tous les champs !" };
  }
  if (payload.age > 18 || payload.age < 2) {
    return {
      ok: false,
      message: "Impossible de mettre un age inférieur à 2 ou supérieur à 18.",
    };
  }
  return { ok: true };
};

module.exports = {
  buildBoardgamePayload,
  validateBoardgamePayload,
};
