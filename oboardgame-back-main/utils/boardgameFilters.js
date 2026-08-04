const { Op } = require("sequelize");

/**
 * Construit la clause where Sequelize à partir des query params catalogue/recherche.
 * Params supportés : q, type, players, duration
 */
const buildBoardgameFilters = (query = {}) => {
  const where = {};
  const and = [];

  const q = typeof query.q === "string" ? query.q.trim() : "";
  if (q) {
    where.name = { [Op.iLike]: `%${q}%` };
  }

  if (query.type && ["Dés", "Cartes", "Plateau"].includes(query.type)) {
    where.type = query.type;
  }

  const players = query.players;
  if (players === "1" || players === 1) {
    and.push({ player_min: { [Op.lte]: 1 }, player_max: { [Op.gte]: 1 } });
  } else if (players === "2" || players === 2) {
    and.push({ player_min: { [Op.lte]: 2 }, player_max: { [Op.gte]: 2 } });
  } else if (players === "3-4") {
    and.push({ player_min: { [Op.lte]: 4 }, player_max: { [Op.gte]: 3 } });
  } else if (players === "5+") {
    and.push({ player_max: { [Op.gte]: 5 } });
  }

  const duration = query.duration;
  if (duration === "30") {
    and.push({ time: { [Op.lte]: 30 } });
  } else if (duration === "30-60") {
    and.push({ time: { [Op.between]: [30, 60] } });
  } else if (duration === "60-120") {
    and.push({ time: { [Op.between]: [60, 120] } });
  } else if (duration === "120+") {
    and.push({ time: { [Op.gte]: 120 } });
  }

  if (and.length) {
    where[Op.and] = and;
  }

  return where;
};

module.exports = { buildBoardgameFilters };
