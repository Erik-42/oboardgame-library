import { createReducer } from '@reduxjs/toolkit';
import {
  loginUser,
  registerUser,
  logoutUser,
  checkAuth,
  deleteAccountUser,
  sessionExpired,
} from '../actions/user_actions';

const initialState = {
  logged: false,
  user: null,
  loading: true,
  error: null,
  message: null,
};

const userReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.logged = true;
      state.user = action.payload.user;
      state.message = action.payload.message || 'Connexion réussie !';
      state.error = null;
    })
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      if (action.payload?.user) {
        state.logged = true;
        state.user = action.payload.user;
      } else {
        state.logged = false;
        state.user = null;
      }
    })
    .addCase(checkAuth.rejected, (state) => {
      state.loading = false;
      state.logged = false;
      state.user = null;
    })
    .addCase(registerUser.fulfilled, (state, action) => {
      state.loading = false;
      state.message = action.payload.message;
      state.error = null;
    })
    .addCase(logoutUser.fulfilled, (state) => {
      state.logged = false;
      state.user = null;
      state.loading = false;
      state.message = 'Déconnexion réussie.';
      state.error = null;
    })
    .addCase(sessionExpired, (state) => {
      state.logged = false;
      state.user = null;
      state.loading = false;
      state.message = null;
      state.error = 'Votre session a expiré. Reconnectez-vous.';
    })
    .addCase(deleteAccountUser.fulfilled, (state, action) => {
      state.logged = false;
      state.user = null;
      state.loading = false;
      state.message = action.payload?.message || 'Compte supprimé.';
      state.error = null;
    })
    .addCase(checkAuth.pending, (state) => {
      if (!state.user && !state.logged) {
        state.loading = true;
      }
      state.error = null;
    })
    .addMatcher(
      (action) =>
        action.type.startsWith('user/') &&
        action.type.endsWith('/pending') &&
        action.type !== 'user/checkAuth/pending',
      (state) => {
        state.loading = true;
        state.error = null;
      }
    )
    .addMatcher(
      (action) =>
        action.type.startsWith('user/') &&
        action.type.endsWith('/rejected') &&
        action.type !== 'user/checkAuth/rejected',
      (state, action) => {
        state.loading = false;
        if (action.type === 'user/login/rejected') {
          state.logged = false;
          state.user = null;
        }
        state.error =
          action.payload?.message || 'Une erreur est survenue.';
      }
    );
});

export default userReducer;
