const decodeEntities = (text = "") =>
  String(text)
    .replace(/&#10;/g, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const pickPrimaryName = (nameNode) => {
  if (!nameNode) return "";
  const names = Array.isArray(nameNode) ? nameNode : [nameNode];
  const primary = names.find((n) => n["@_type"] === "primary") || names[0];
  return primary?.["@_value"] || primary?.["#text"] || "";
};

const attrInt = (node, fallback = 0) => {
  const raw = node?.["@_value"] ?? node;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
};

const collectLinkValues = (links, type) => {
  const list = Array.isArray(links) ? links : links ? [links] : [];
  return list
    .filter((link) => link["@_type"] === type)
    .map((link) => link["@_value"])
    .filter(Boolean);
};

const inferType = (categories = [], mechanics = []) => {
  const haystack = [...categories, ...mechanics].join(" ").toLowerCase();
  if (
    haystack.includes("dice") ||
    haystack.includes("dés") ||
    haystack.includes("yahtzee")
  ) {
    return "Dés";
  }
  if (
    haystack.includes("card") ||
    haystack.includes("cartes") ||
    haystack.includes("deck")
  ) {
    return "Cartes";
  }
  return "Plateau";
};

const truncate = (text, max = 280) => {
  if (!text) return "";
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
};

/** Map a BGG <item> from /thing to our catalogue DTO. */
const mapThingToBoardgame = (item) => {
  if (!item) return null;
  const bggId = Number(item["@_id"]);
  if (!bggId) return null;

  const categories = collectLinkValues(item.link, "boardgamecategory");
  const mechanics = collectLinkValues(item.link, "boardgamemechanic");
  const description = decodeEntities(item.description || "");
  const playerMin = attrInt(item.minplayers, 1);
  const playerMax = Math.max(attrInt(item.maxplayers, playerMin), playerMin);
  const time = attrInt(item.playingtime, attrInt(item.maxplaytime, 30)) || 30;
  const age = attrInt(item.minage, 8) || 8;
  const type = inferType(categories, mechanics);
  const image = typeof item.image === "string" ? item.image : "";
  const thumbnail = typeof item.thumbnail === "string" ? item.thumbnail : image;
  const year = attrInt(item.yearpublished, null);

  return {
    id: null,
    bgg_id: bggId,
    source: "bgg",
    name: pickPrimaryName(item.name) || `Jeu BGG #${bggId}`,
    player_min: playerMin,
    player_max: playerMax,
    min_players: playerMin,
    max_players: playerMax,
    time,
    age,
    type,
    description: truncate(description, 400),
    description_full: description,
    image,
    thumbnail,
    yearpublished: year,
    categories,
    bgg_url: `https://boardgamegeek.com/boardgame/${bggId}`,
  };
};

/** Lightweight map from /search or /hot before enrichment. */
const mapSearchOrHotItem = (item) => {
  if (!item) return null;
  const bggId = Number(item["@_id"]);
  if (!bggId) return null;
  return {
    id: null,
    bgg_id: bggId,
    source: "bgg",
    name: pickPrimaryName(item.name) || item.name?.["@_value"] || `Jeu #${bggId}`,
    yearpublished: attrInt(item.yearpublished, null),
    thumbnail: typeof item.thumbnail === "string" ? item.thumbnail : "",
    image: typeof item.thumbnail === "string" ? item.thumbnail : "",
    player_min: 1,
    player_max: 4,
    time: 30,
    age: 8,
    type: "Plateau",
    description: "",
    bgg_url: `https://boardgamegeek.com/boardgame/${bggId}`,
  };
};

const applyClientFilters = (game, { type, players, duration } = {}) => {
  if (!game) return false;

  if (type && game.type !== type) return false;

  if (players) {
    const min = game.player_min ?? 1;
    const max = game.player_max ?? min;
    if (players === "1" && !(min <= 1 && max >= 1)) return false;
    if (players === "2" && !(min <= 2 && max >= 2)) return false;
    if (players === "3-4" && !(min <= 4 && max >= 3)) return false;
    if (players === "5+" && max < 5) return false;
  }

  if (duration) {
    const t = game.time ?? 30;
    if (duration === "30" && t > 30) return false;
    if (duration === "30-60" && (t < 30 || t > 60)) return false;
    if (duration === "60-120" && (t < 60 || t > 120)) return false;
    if (duration === "120+" && t < 120) return false;
  }

  return true;
};

module.exports = {
  decodeEntities,
  pickPrimaryName,
  inferType,
  mapThingToBoardgame,
  mapSearchOrHotItem,
  applyClientFilters,
};
