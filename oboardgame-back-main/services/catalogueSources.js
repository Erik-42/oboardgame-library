/**
 * Catalogue multi-sources.
 *
 * Sources disponibles :
 * - 'bgg' : BoardGameGeek (API publique officielle, nécessite BGG_TOKEN)
 * - 'myludo' : MyLudo (aucune API publique documentée -> stub)
 * - 'ludoma' : Ludoma (aucune API publique documentée -> stub)
 * - 'trictrac' : TricTrac (aucune API publique documentée -> stub)
 * - 'theboardgamedb' : TheBoardGameDB (API non stable / clé requise -> stub)
 *
 * Chaque source expose une fonction `search(query)` qui retourne un tableau de jeux
 * au format DTO catalogue (compatbile avec mapBoardgameForUi).
 *
 * Les sources sans API publique retournent une erreur explicite plutôt que d'essayer
 * du scraping non autorisé.
 */

const bggClient = require('./bggClient');
const bggCatalog = require('./bggCatalog');

const SOURCES = {
  bgg: {
    label: 'BoardGameGeek',
    enabled: () => bggClient.isEnabled(),
    description: 'Catalogue communautaire BoardGameGeek (API officielle).',
  },
  myludo: {
    label: 'MyLudo',
    enabled: () => false,
    description: 'Aucune API publique documentée. Import manuel requis.',
  },
  ludoma: {
    label: 'Ludoma',
    enabled: () => false,
    description: 'Aucune API publique documentée. Import manuel requis.',
  },
  trictrac: {
    label: 'TricTrac',
    enabled: () => false,
    description: 'Aucune API publique documentée. Import manuel requis.',
  },
  theboardgamedb: {
    label: 'TheBoardGameDB',
    enabled: () => false,
    description: 'API non stable / clé requise. Import manuel requis.',
  },
};

const listSources = () => {
  return Object.entries(SOURCES).map(([key, info]) => ({
    key,
    label: info.label,
    enabled: info.enabled(),
    description: info.description,
  }));
};

const getSource = (key) => SOURCES[key];

const searchInSource = async (sourceKey, query) => {
  const source = getSource(sourceKey);
  if (!source) {
    const err = new Error(`Source inconnue : ${sourceKey}`);
    err.code = 'SOURCE_UNKNOWN';
    throw err;
  }

  switch (sourceKey) {
    case 'bgg':
      if (!source.enabled()) {
        const err = new Error('BoardGameGeek non configuré. Ajoutez BGG_TOKEN dans le .env.');
        err.code = 'BGG_NOT_CONFIGURED';
        throw err;
      }
      const games = await bggCatalog.catalogueFromBgg({ q: query });
      return games;

    default:
      const err = new Error(
        `${source.label} : ${source.description}`
      );
      err.code = 'SOURCE_NO_API';
      throw err;
  }
};

module.exports = {
  SOURCES,
  listSources,
  getSource,
  searchInSource,
};
