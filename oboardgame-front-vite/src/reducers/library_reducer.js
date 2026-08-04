import { createReducer } from '@reduxjs/toolkit';
import {
  fetchLibrary,
  addGameToLibrary,
  updateGameInLibrary,
  removeGameFromLibrary,
} from '../actions/library_actions';

const initialState = {
  games: [],
  loading: false,
  error: null,
};

const libraryReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchLibrary.fulfilled, (state, action) => {
      state.loading = false;
      const gamesData = action.payload?.data || [];
      state.games = Array.isArray(gamesData) ? gamesData : [];
      state.error = null;
    })
    .addCase(addGameToLibrary.fulfilled, (state, action) => {
      state.loading = false;
      const newGame = action.payload?.data;
      if (newGame) {
        state.games.push(newGame);
      }
    })
    .addCase(updateGameInLibrary.fulfilled, (state, action) => {
      state.loading = false;
      const updatedGame = action.payload?.data;
      if (updatedGame) {
        const index = state.games.findIndex((game) => game.id === updatedGame.id);
        if (index !== -1) {
          state.games[index] = updatedGame;
        }
      }
    })
    .addCase(removeGameFromLibrary.fulfilled, (state, action) => {
      state.loading = false;
      const gameId = action.payload?.id;
      if (gameId) {
        state.games = state.games.filter((game) => game.id !== gameId);
      }
    })
    .addMatcher(
      (action) =>
        action.type.startsWith('library/') && action.type.endsWith('/pending'),
      (state) => {
        state.loading = true;
        state.error = null;
      }
    )
    .addMatcher(
      (action) =>
        action.type.startsWith('library/') && action.type.endsWith('/rejected'),
      (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message ||
          action.error?.message ||
          "Une erreur est survenue lors de l'opération.";
      }
    );
});

export default libraryReducer;
