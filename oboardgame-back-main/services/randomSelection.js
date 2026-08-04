/**
 * Tirage aléatoire simple parmi une liste de jeux Sequelize ou plain objects.
 */
function randomSelection(games = []) {
  if (!Array.isArray(games) || games.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random() * games.length);
  return games[index];
}

module.exports = randomSelection;
