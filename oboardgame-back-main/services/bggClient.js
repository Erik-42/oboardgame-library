const { XMLParser } = require("fast-xml-parser");

const BGG_BASE = "https://boardgamegeek.com/xmlapi2";
const DEFAULT_TIMEOUT_MS = 15000;
const MAX_RETRIES_202 = 5;
const RETRY_DELAY_MS = 1200;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  isArray: (name) =>
    ["item", "link", "name", "rank", "results"].includes(name),
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getToken = () => process.env.BGG_TOKEN || process.env.BGG_ACCESS_TOKEN || "";

const isEnabled = () => Boolean(getToken()) && process.env.BGG_ENABLED !== "false";

async function bggFetch(pathWithQuery, { retries = MAX_RETRIES_202 } = {}) {
  const token = getToken();
  if (!token) {
    const err = new Error("BGG_TOKEN manquant : configurez un jeton Application Tokens sur BoardGameGeek.");
    err.code = "BGG_TOKEN_MISSING";
    throw err;
  }

  const url = `${BGG_BASE}${pathWithQuery}`;
  let attempt = 0;

  while (attempt <= retries) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/xml, text/xml, */*",
          "User-Agent": "OBoardgameLibrary/1.0 (dev; contact via FRONT_URL)",
        },
        signal: controller.signal,
      });

      if (response.status === 202) {
        attempt += 1;
        if (attempt > retries) {
          const err = new Error("BoardGameGeek n'a pas répondu à temps (202).");
          err.code = "BGG_TIMEOUT";
          throw err;
        }
        await sleep(RETRY_DELAY_MS * attempt);
        continue;
      }

      if (response.status === 401 || response.status === 403) {
        const err = new Error("Jeton BoardGameGeek refusé. Vérifiez BGG_TOKEN.");
        err.code = "BGG_UNAUTHORIZED";
        throw err;
      }

      if (!response.ok) {
        const err = new Error(`Erreur BoardGameGeek HTTP ${response.status}`);
        err.code = "BGG_HTTP";
        err.status = response.status;
        throw err;
      }

      const xml = await response.text();
      return parser.parse(xml);
    } finally {
      clearTimeout(timer);
    }
  }

  const err = new Error("Échec d'appel BoardGameGeek.");
  err.code = "BGG_FAILED";
  throw err;
}

async function searchGames(query, { type = "boardgame", exact = false } = {}) {
  const q = encodeURIComponent(String(query || "").trim());
  if (!q) return [];
  const exactParam = exact ? "&exact=1" : "";
  const data = await bggFetch(`/search?query=${q}&type=${type}${exactParam}`);
  const items = data?.items?.item || [];
  return items;
}

async function getThings(ids, { stats = true } = {}) {
  const list = [...new Set((ids || []).map((id) => Number(id)).filter(Boolean))];
  if (!list.length) return [];

  const chunks = [];
  for (let i = 0; i < list.length; i += 20) {
    chunks.push(list.slice(i, i + 20));
  }

  const results = [];
  for (const chunk of chunks) {
    const statsParam = stats ? "&stats=1" : "";
    const data = await bggFetch(`/thing?id=${chunk.join(",")}${statsParam}`);
    const items = data?.items?.item || [];
    results.push(...items);
    if (chunks.length > 1) await sleep(400);
  }
  return results;
}

async function getHotBoardgames() {
  const data = await bggFetch("/hot?type=boardgame");
  return data?.items?.item || [];
}

module.exports = {
  isEnabled,
  getToken,
  bggFetch,
  searchGames,
  getThings,
  getHotBoardgames,
};
