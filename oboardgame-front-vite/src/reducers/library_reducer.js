import { createReducer } from '@reduxjs/toolkit';
import {
  fetchLibrary,
  fetchWishlist,
  addGameToLibrary,
  updateGameInLibrary,
  removeGameFromLibrary,
} from '../actions/library_actions';
import { logoutUser, deleteAccountUser, sessionExpired } from '../actions/user_actions';

const initialState = {
  games: [],
  wishlist: [],
  loading: false,
  error: null,
};

const libraryReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchLibrary.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchLibrary.fulfilled, (state, action) => {
      state.loading = false;
      const gamesData = action.payload?.data || [];
      state.games = Array.isArray(gamesData) ? gamesData : [];
      state.error = null;
    })
    .addCase(fetchWishlist.fulfilled, (state, action) => {
      state.loading = false;
      const wishlistData = action.payload?.data || [];
      state.wishlist = Array.isArray(wishlistData) ? wishlistData : [];
      state.error = null;
    })
    .addCase(fetchWishlist.rejected, (state, action) => {
      state.loading = false;
      state.error =
        action.payload?.message ||
        action.error?.message ||
        'Impossible de charger la wishlist.';
    })
    .addCase(fetchLibrary.rejected, (state, action) => {
      state.loading = false;
      state.error =
        action.payload?.message ||
        action.error?.message ||
        'Impossible de charger la bibliothèque.';
    })
    .addCase(addGameToLibrary.fulfilled, (state, action) => {
      const newGame = action.payload?.data;
      if (!newGame?.id) return;
      const exists = state.games.some((game) => game.id === newGame.id);
      if (!exists) {
        state.games.push(newGame);
      }
      state.error = null;
    })
    .addCase(addGameToLibrary.rejected, (state, action) => {
      state.error =
        action.payload?.message ||
        action.error?.message ||
        "Impossible d'ajouter le jeu.";
    })
    .addCase(updateGameInLibrary.fulfilled, (state, action) => {
      const updatedGame = action.payload?.data;
      if (updatedGame) {
        const index = state.games.findIndex((game) => game.id === updatedGame.id);
        if (index !== -1) {
          const previous = state.games[index];
          state.games[index] = {
            ...previous,
            ...updatedGame,
            rating:
              updatedGame.rating != null ? updatedGame.rating : previous.rating,
            comment:
              updatedGame.comment != null
                ? updatedGame.comment
                : previous.comment,
            boardgame: updatedGame.boardgame || previous.boardgame,
          };
        }
      }
      state.error = null;
    })
    .addCase(updateGameInLibrary.rejected, (state, action) => {
      state.error =
        action.payload?.message ||
        action.error?.message ||
        'Impossible de mettre à jour le jeu.';
    })
    .addCase(removeGameFromLibrary.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(removeGameFromLibrary.fulfilled, (state, action) => {
      state.loading = false;
      state.games = state.games.filter((game) => game.id !== action.payload.id);
      state.error = null;
    })
    .addCase(removeGameFromLibrary.rejected, (state, action) => {
      state.loading = false;
      state.error =
        action.payload?.message ||
        action.error?.message ||
        'Impossible de supprimer le jeu.';
    })
    .addCase(logoutUser.fulfilled, (state) => {
      state.games = [];
      state.loading = false;
      state.error = null;
    })
    .addCase(deleteAccountUser.fulfilled, (state) => {
      state.games = [];
      state.loading = false;
      state.error = null;
    })
    .addCase(sessionExpired, (state) => {
      state.games = [];
      state.loading = false;
      state.error = null;
    });
});

export default libraryReducer;
