const sanitizeHtml = require("sanitize-html");

const defaultOptionsSanitize = {
  allowedTags: [],
  allowedAttributes: {},
};

const BOARDGAME_TYPES = ["Dés", "Cartes", "Plateau"];

const toInteger = (value) => {
  if (value === "" || value == null) return NaN;
  const number = Number(value);
  return Number.isInteger(number) ? number : NaN;
};

const cleanOptionalText = (value, maxLength) => {
  if (value == null) return undefined;
  return sanitizeHtml(String(value), defaultOptionsSanitize).trim().slice(0, maxLength);
};

/** Mappe le body front/API vers les colonnes Sequelize boardgame. */
const buildBoardgamePayload = (body = {}) => {
  const payload = {
    name: sanitizeHtml(body.name || "", defaultOptionsSanitize).trim(),
    player_min: toInteger(body.player_min ?? body.min_players),
    player_max: toInteger(body.player_max ?? body.max_players),
    time: toInteger(body.time ?? body.playtime),
    age: toInteger(body.age),
    type: body.type,
  };

  const description = cleanOptionalText(body.description, 10000);
  const image = cleanOptionalText(body.image, 2048);
  const thumbnail = cleanOptionalText(body.thumbnail, 2048);
  if (description !== undefined) payload.description = description;
  if (image !== undefined) payload.image = image;
  if (thumbnail !== undefined) payload.thumbnail = thumbnail;
  if (body.bgg_id != null) payload.bgg_id = toInteger(body.bgg_id);

  return payload;
};

const validateBoardgamePayload = (payload) => {
  if (!payload.name || payload.name.length > 100) {
    return { ok: false, message: "Le nom du jeu est requis et doit faire au maximum 100 caractères." };
  }
  if (
    !Number.isInteger(payload.player_min) ||
    !Number.isInteger(payload.player_max) ||
    !Number.isInteger(payload.time) ||
    !Number.isInteger(payload.age) ||
    !BOARDGAME_TYPES.includes(payload.type)
  ) {
    return { ok: false, message: "Merci de remplir tous les champs avec des valeurs valides." };
  }
  if (payload.player_min < 1 || payload.player_max < payload.player_min || payload.player_max > 100) {
    return { ok: false, message: "Le nombre de joueurs est invalide." };
  }
  if (payload.time < 1 || payload.time > 10080) {
    return { ok: false, message: "La durée de jeu est invalide." };
  }
  if (payload.age < 2 || payload.age > 18) {
    return {
      ok: false,
      message: "Impossible de mettre un age inférieur à 2 ou supérieur à 18.",
    };
  }
  if (payload.bgg_id !== undefined && (!Number.isInteger(payload.bgg_id) || payload.bgg_id <= 0)) {
    return { ok: false, message: "L'identifiant BoardGameGeek est invalide." };
  }
  return { ok: true };
};

module.exports = {
  BOARDGAME_TYPES,
  buildBoardgamePayload,
  validateBoardgamePayload,
};
