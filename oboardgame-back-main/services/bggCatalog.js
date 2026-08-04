const bggClient = require("./bggClient");
const {
  mapThingToBoardgame,
  mapSearchOrHotItem,
  applyClientFilters,
} = require("./bggMapper");
const { getCached, setCached } = require("./memoryCache");
const { Boardgame } = require("../models/associations");

const HOT_CACHE_TTL = 30 * 60 * 1000;
const SEARCH_CACHE_TTL = 10 * 60 * 1000;
const THING_CACHE_TTL = 24 * 60 * 60 * 1000;

const enrichWithLocalIds = async (games) => {
  if (!game?.bgg_id) return game;
  const local = await Boardgame.findOne({ where: { bgg_id: game.bgg_id } });
  if (!local) return game;
  return {
    ...game,
    id: local.id,
    source: "local",
  };
};

const getThingsCached = async (ids) => {
  const missing = [];
  const found = [];

  for (const id of ids) {
    const cached = getCached(`bgg:thing:${id}`);
    if (cached) found.push(cached);
    else missing.push(id);
  }

  if (missing.length) {
    const items = await bggClient.getThings(missing);
    for (const item of items) {
      const mapped = mapThingToBoardgame(item);
      if (mapped) {
        setCached(`bgg:thing:${mapped.bgg_id}`, mapped, THING_CACHE_TTL);
        found.push(mapped);
      }
    }
  }

  const byId = new Map(found.map((g) => [g.bgg_id, g]));
  return ids.map((id) => byId.get(Number(id))).filter(Boolean);
};

const catalogueFromBgg = async (query = {}) => {
  const q = String(query.q || "").trim();
  const cacheKey = q
    ? `bgg:search:${q.toLowerCase()}`
    : "bgg:hot";

  let mapped = getCached(cacheKey);
  if (!mapped) {
    if (q) {
      const searchItems = await bggClient.searchGames(q);
      const ids = searchItems
        .map((item) => Number(item["@_id"]))
        .filter(Boolean)
        .slice(0, 20);
      mapped = await getThingsCached(ids);
      // Fallback si thing échoue partiellement : stubs search
      if (!mapped.length && searchItems.length) {
        mapped = searchItems.map(mapSearchOrHotItem).filter(Boolean).slice(0, 20);
      }
    } else {
      const hotItems = await bggClient.getHotBoardgames();
      const ids = hotItems
        .map((item) => Number(item["@_id"]))
        .filter(Boolean)
        .slice(0, 20);
      mapped = await getThingsCached(ids);
      if (!mapped.length) {
        mapped = hotItems.map(mapSearchOrHotItem).filter(Boolean).slice(0, 20);
      }
    }
    setCached(cacheKey, mapped, q ? SEARCH_CACHE_TTL : HOT_CACHE_TTL);
  }

  const filtered = mapped.filter((game) => applyClientFilters(game, query));
  return Promise.all(filtered.map(enrichWithLocalIds));
};

const importByBggId = async (bggId) => {
  const id = Number(bggId);
  if (!id) {
    const err = new Error("bgg_id invalide");
    err.code = "BGG_INVALID_ID";
    throw err;
  }

  const existing = await Boardgame.findOne({ where: { bgg_id: id } });
  if (existing) return existing;

  const [mapped] = await getThingsCached([id]);
  if (!mapped) {
    const err = new Error("Jeu introuvable sur BoardGameGeek");
    err.code = "BGG_NOT_FOUND";
    throw err;
  }

  return Boardgame.create({
    name: mapped.name.slice(0, 100),
    player_min: mapped.player_min,
    player_max: mapped.player_max,
    time: mapped.time,
    age: mapped.age,
    type: mapped.type,
    bgg_id: mapped.bgg_id,
    description: mapped.description_full || mapped.description || null,
    image: mapped.image || null,
    thumbnail: mapped.thumbnail || null,
  });
};

module.exports = {
  catalogueFromBgg,
  importByBggId,
  getThingsCached,
};
