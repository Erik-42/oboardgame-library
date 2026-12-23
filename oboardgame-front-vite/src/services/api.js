import axios from 'axios';

export const AUTH_EXPIRED_EVENT = 'oboardgame:auth-expired';

const getStorage = () =>
  typeof window !== 'undefined' ? window.localStorage : null;

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const path = typeof window !== 'undefined' ? window.location.pathname : '';
      const isAuthPage = path === '/login' || path === '/register';
      if (!isAuthPage && typeof window !== 'undefined') {
        getStorage()?.removeItem('user');
        getStorage()?.removeItem('token');
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
    }
    return Promise.reject(error);
  }
);

const STATUS_TO_API = {
  owned: 'possédé',
  wanted: 'souhaité',
  wished: 'souhaité',
  borrowed: 'emprunté',
  played: 'joué',
  possédé: 'possédé',
  souhaité: 'souhaité',
  emprunté: 'emprunté',
  joué: 'joué',
};

export const toApiStatus = (status) => {
  if (status == null || status === '') return 'possédé';
  return STATUS_TO_API[status] || STATUS_TO_API[String(status).toLowerCase()] || status;
};

/** Parse UI playtime strings into minutes for the API. */
export const parsePlaytimeMinutes = (playtime) => {
  if (typeof playtime === 'number' && !Number.isNaN(playtime)) return playtime;
  const value = String(playtime || '');
  if (value.includes('2h+') || value.includes('2+')) return 120;
  if (value.includes('1-2')) return 90;
  const match = value.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 30;
};

/** Map a boardgame row from API → UI shape used by Library. */
export const mapBoardgameForUi = (boardgame = {}) => {
  const playerMin = boardgame.player_min ?? boardgame.min_players ?? 1;
  const playerMax = boardgame.player_max ?? boardgame.max_players ?? playerMin;
  const time = boardgame.time ?? boardgame.playtime ?? 30;

  return {
    ...boardgame,
    player_min: playerMin,
    player_max: playerMax,
    min_players: playerMin,
    max_players: playerMax,
    time,
    playtime: typeof time === 'number' ? `${time} min` : String(time),
    players: `${playerMin}-${playerMax}`,
    age: boardgame.age ?? 8,
    type: boardgame.type || 'Plateau',
    description:
      boardgame.description ||
      (boardgame.type ? `Type : ${boardgame.type} · Âge ${boardgame.age || '?'}+` : ''),
    description_full: boardgame.description_full || boardgame.description || '',
    image: boardgame.image || boardgame.thumbnail || '',
    thumbnail: boardgame.thumbnail || boardgame.image || '',
    bgg_id: boardgame.bgg_id ?? null,
    source: boardgame.source || (boardgame.bgg_id && !boardgame.id ? 'bgg' : 'local'),
    external_id: boardgame.external_id ?? null,
    external_url: boardgame.external_url ?? null,
    yearpublished: boardgame.yearpublished ?? null,
    categories: boardgame.categories ?? [],
    mechanics: boardgame.mechanics ?? [],
    bgg_url:
      boardgame.bgg_url ||
      boardgame.external_url ||
      (boardgame.bgg_id
        ? `https://boardgamegeek.com/boardgame/${boardgame.bgg_id}`
        : null),
  };
};

export const mapLibraryEntryForUi = (entry) => {
  if (!entry) return entry;
  return {
    ...entry,
    status: entry.status || 'possédé',
    available: entry.status !== 'emprunté',
    rating: entry.rating != null ? Number(entry.rating) : null,
    comment: entry.comment || null,
    boardgame: mapBoardgameForUi(entry.boardgame || {}),
  };
};

export const login = async (credentials) => {
  const response = await apiClient.post('/login', credentials);
  if (response.data?.user) {
    getStorage()?.setItem('user', JSON.stringify(response.data.user));
  }
  getStorage()?.removeItem('token');
  return response;
};

export const logout = async () => {
  try {
    return await apiClient.post('/logout');
  } finally {
    getStorage()?.removeItem('user');
    getStorage()?.removeItem('token');
  }
};

export const register = (userData) => {
  const payload = {
    pseudo: userData.pseudo,
    email: userData.email,
    password: userData.password,
    passwordRepeat: userData.passwordRepeat ?? userData.confirmPassword,
  };
  return apiClient.post('/registerUser', payload);
};

export const fetchUser = () => apiClient.get('/user');

export const getLibrary = async () => {
  const response = await apiClient.get('/library');
  const entries = Array.isArray(response.data?.data)
    ? response.data.data.map(mapLibraryEntryForUi)
    : [];
  return {
    ...response,
    data: {
      ...response.data,
      data: entries,
    },
  };
};

export const addGameToLibrary = async (gameData) => {
  let boardgameId = gameData.id;

  // Si le jeu vient d'un catalogue externe (BGG) et n'est pas encore en base locale,
  // on l'importe d'abord pour conserver toutes ses infos (description, catégories, etc.)
  if (!boardgameId && gameData.bgg_id) {
    const imported = await importBoardgameFromBgg(gameData.bgg_id);
    boardgameId = imported.data?.data?.id;
  }

  if (!boardgameId) {
    // Fallback : création locale minimale si aucun id ni bgg_id
    const playerMin =
      gameData.player_min ??
      gameData.min_players ??
      (gameData.players ? parseInt(String(gameData.players).split('-')[0], 10) : 1);
    const playerMax =
      gameData.player_max ??
      gameData.max_players ??
      (gameData.players
        ? parseInt(String(gameData.players).split('-')[1] || String(gameData.players).split('-')[0], 10)
        : playerMin);

    const boardgamePayload = {
      name: gameData.name,
      player_min: playerMin,
      player_max: playerMax,
      min_players: gameData.min_players ?? gameData.player_min ?? playerMin,
      max_players: gameData.max_players ?? gameData.player_max ?? playerMax,
      time: parsePlaytimeMinutes(gameData.time ?? gameData.playtime),
      age: parseInt(gameData.age, 10) || 8,
      type: gameData.type || 'Plateau',
      description: gameData.description || '',
      description_full: gameData.description_full || gameData.description || '',
      image: gameData.image || '',
      thumbnail: gameData.thumbnail || gameData.image || '',
      source: gameData.source || 'local',
      external_id: gameData.external_id ?? null,
      external_url: gameData.external_url ?? null,
      yearpublished: gameData.yearpublished ?? null,
      categories: gameData.categories ?? [],
      mechanics: gameData.mechanics ?? [],
    };

    const gameResponse = await apiClient.post('/boardgame/create', boardgamePayload);
    const boardgame =
      gameResponse.data?.newBoardgame || gameResponse.data?.data || gameResponse.data;
    boardgameId = boardgame?.id;
  }

  if (!boardgameId) {
    throw new Error("Impossible de récupérer l'identifiant du jeu");
  }

  try {
    const libraryResponse = await apiClient.post('/library', {
      boardgame_id: boardgameId,
      status: toApiStatus(gameData.status || 'possédé'),
      borrower_name: gameData.borrower_name || undefined,
      borrowed_at: gameData.borrowed_at || undefined,
      return_at: gameData.return_at ?? null,
    });

    return {
      ...libraryResponse,
      data: {
        ...libraryResponse.data,
        data: mapLibraryEntryForUi(libraryResponse.data?.data),
      },
    };
  } catch (error) {
    // Ancien comportement 409 : remonter un message clair
    if (error.response?.status === 409) {
      const err = new Error(
        error.response?.data?.message ||
          'Ce jeu est déjà dans votre bibliothèque.'
      );
      err.response = error.response;
      throw err;
    }
    throw error;
  }
};

export const updateGameStatus = async (id, status, loan = {}) => {
  const payload = {
    status: toApiStatus(status),
  };
  if (toApiStatus(status) === 'emprunté') {
    if (loan.borrower_name != null) payload.borrower_name = loan.borrower_name;
    if (loan.borrowed_at != null) payload.borrowed_at = loan.borrowed_at;
    if (Object.prototype.hasOwnProperty.call(loan, 'return_at')) {
      payload.return_at = loan.return_at;
    }
  }
  const response = await apiClient.put(`/library/${id}`, payload);
  return {
    ...response,
    data: {
      ...response.data,
      data: mapLibraryEntryForUi(response.data?.data),
    },
  };
};

export const removeGameFromLibrary = (id) => apiClient.delete(`/library/${id}`);

export const getWishlist = async () => {
  const response = await apiClient.get('/library/wishlist');
  const entries = Array.isArray(response.data?.data)
    ? response.data.data.map(mapLibraryEntryForUi)
    : [];
  return {
    ...response,
    data: {
      ...response.data,
      data: entries,
    },
  };
};

export const getBoardgames = async (filters = {}) => {
  const params = {};
  if (filters.q) params.q = filters.q;
  if (filters.type) params.type = filters.type;
  if (filters.players) params.players = filters.players;
  if (filters.duration) params.duration = filters.duration;
  if (filters.source) params.source = filters.source;

  const response = await apiClient.get('/boardgame', { params });
  const games = Array.isArray(response.data?.data)
    ? response.data.data.map(mapBoardgameForUi)
    : [];
  return {
    ...response,
    data: {
      ...response.data,
      data: games,
    },
  };
};

export const getBoardgameById = async (id) => {
  const response = await apiClient.get(`/boardgame/${id}`);
  return {
    ...response,
    data: {
      ...response.data,
      data: mapBoardgameForUi(response.data?.data || {}),
    },
  };
};

export const getBoardgameByBggId = async (bggId) => {
  const response = await apiClient.get(`/boardgame/bgg/${bggId}`);
  return {
    ...response,
    data: {
      ...response.data,
      data: mapBoardgameForUi(response.data?.data || {}),
    },
  };
};

export const getCatalogueSources = async () => {
  const response = await apiClient.get('/boardgame/sources');
  return response.data?.data || [];
};

/** Chemin front vers la fiche détail d'un jeu. */
export const getBoardgameDetailPath = (game) => {
  if (game?.id) return `/boardgames/${game.id}`;
  if (game?.bgg_id) return `/boardgames/bgg/${game.bgg_id}`;
  return null;
};

/** Ajoute un jeu déjà existant au catalogue dans la bibliothèque. */
export const addExistingGameToLibrary = async (boardgameId, status = 'possédé') => {
  const libraryResponse = await apiClient.post('/library', {
    boardgame_id: boardgameId,
    status: toApiStatus(status),
  });
  return {
    ...libraryResponse,
    data: {
      ...libraryResponse.data,
      data: mapLibraryEntryForUi(libraryResponse.data?.data),
    },
  };
};

/** Importe un jeu BGG en base locale (idempotent via bgg_id). */
export const importBoardgameFromBgg = (bggId) =>
  apiClient.post('/boardgame/import', { bgg_id: bggId });

/**
 * Ajoute un jeu du catalogue (local ou BGG) à la bibliothèque.
 * Si le jeu n'existe que côté BGG, il est d'abord importé en base locale.
 */
export const addCatalogueGameToLibrary = async (game, status = 'possédé') => {
  let boardgameId = game?.id;
  if (!boardgameId && game?.bgg_id) {
    const imported = await importBoardgameFromBgg(game.bgg_id);
    boardgameId = imported.data?.data?.id;
  }
  if (!boardgameId) {
    throw new Error("Impossible d'identifier le jeu à ajouter");
  }
  return addExistingGameToLibrary(boardgameId, status);
};

export const sendContactForm = (formData) =>
  apiClient.post('/contact', formData);

export const forgotPassword = (email) =>
  apiClient.post('/forgotPassword', { email });

export const resetPasswordWithToken = (token, password, passwordRepeat) =>
  apiClient.put(`/updatePassword/${token}`, { password, passwordRepeat });

export const changePassword = (password, newPassword, newPasswordRepeat) =>
  apiClient.put('/updatePassword', { password, newPassword, newPasswordRepeat });

export const deleteAccount = () => apiClient.delete('/deleteAccount');

export const getRandomBoardgame = async (filters = {}) => {
  const params = {};
  if (filters.type) params.type = filters.type;
  if (filters.players) params.players = filters.players;
  if (filters.duration) params.duration = filters.duration;
  const response = await apiClient.get('/boardgame/random', { params });
  return {
    ...response,
    data: {
      ...response.data,
      data: mapBoardgameForUi(response.data?.data || {}),
    },
  };
};

export const getNoteForGame = (boardgameId) =>
  apiClient.get(`/notes/${boardgameId}`);

export const upsertNote = (boardgameId, { rating, comment }) =>
  apiClient.put(`/notes/${boardgameId}`, { rating, comment });
