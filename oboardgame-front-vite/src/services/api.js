import axios from 'axios';

const apiClient = axios.create({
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
      const path = window.location.pathname;
      const isAuthPage = path === '/login' || path === '/register';
      if (!isAuthPage) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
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

export const toApiStatus = (status) =>
  STATUS_TO_API[status] || STATUS_TO_API[String(status || '').toLowerCase()] || 'possédé';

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
    image: boardgame.image || '',
  };
};

export const mapLibraryEntryForUi = (entry) => {
  if (!entry) return entry;
  return {
    ...entry,
    status: entry.status || 'possédé',
    available: entry.status !== 'emprunté',
    boardgame: mapBoardgameForUi(entry.boardgame || {}),
  };
};

export const login = async (credentials) => {
  const response = await apiClient.post('/login', credentials);
  if (response.data?.user) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  localStorage.removeItem('token');
  return response;
};

export const logout = async () => {
  try {
    return await apiClient.post('/logout');
  } finally {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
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
    time: parsePlaytimeMinutes(gameData.time ?? gameData.playtime),
    age: parseInt(gameData.age, 10) || 8,
    type: gameData.type || 'Plateau',
  };

  const gameResponse = await apiClient.post('/boardgame/create', boardgamePayload);
  const created =
    gameResponse.data?.newBoardgame || gameResponse.data?.data || gameResponse.data;
  const boardgameId = created?.id;

  if (!boardgameId) {
    throw new Error("Impossible de récupérer l'identifiant du jeu créé");
  }

  const libraryResponse = await apiClient.post('/library', {
    boardgame_id: boardgameId,
    status: toApiStatus(gameData.status || 'possédé'),
  });

  return {
    ...libraryResponse,
    data: {
      ...libraryResponse.data,
      data: mapLibraryEntryForUi(libraryResponse.data?.data),
    },
  };
};

export const updateGameStatus = async (id, status, loan = {}) => {
  const payload = {
    status: toApiStatus(status),
  };
  if (toApiStatus(status) === 'emprunté') {
    if (loan.borrower_name != null) payload.borrower_name = loan.borrower_name;
    if (loan.borrowed_at != null) payload.borrowed_at = loan.borrowed_at;
    if (loan.return_at != null) payload.return_at = loan.return_at;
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

export const getBoardgames = async (filters = {}) => {
  const params = {};
  if (filters.q) params.q = filters.q;
  if (filters.type) params.type = filters.type;
  if (filters.players) params.players = filters.players;
  if (filters.duration) params.duration = filters.duration;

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

export const sendContactForm = (formData) =>
  apiClient.post('/contact', formData);

export const forgotPassword = (email) =>
  apiClient.post('/forgotPassword', { email });

export const resetPasswordWithToken = (token, password, passwordRepeat) =>
  apiClient.put(`/updatePassword/${token}`, { password, passwordRepeat });

export const changePassword = (password, newPassword, newPasswordRepeat) =>
  apiClient.put('/updatePassword', { password, newPassword, newPasswordRepeat });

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

export const getNotes = () => apiClient.get('/notes');

export const getNoteForGame = (boardgameId) =>
  apiClient.get(`/notes/${boardgameId}`);

export const upsertNote = (boardgameId, { rating, comment }) =>
  apiClient.put(`/notes/${boardgameId}`, { rating, comment });

export const deleteNote = (boardgameId) =>
  apiClient.delete(`/notes/${boardgameId}`);
