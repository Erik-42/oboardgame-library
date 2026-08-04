import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../services/api';

export const loginUser = createAsyncThunk(
  'user/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.login(credentials);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Erreur de connexion' });
    }
  }
);

export const registerUser = createAsyncThunk(
  'user/register',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.register(userData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Erreur d'inscription" });
    }
  }
);

export const logoutUser = createAsyncThunk(
  'user/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.logout();
      return;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Erreur de déconnexion' });
    }
  }
);

export const checkAuth = createAsyncThunk(
  'user/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchUser();
      if (data?.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      } else {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
      return data;
    } catch (error) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      // Proxy / API indisponible pendant un restart : traiter comme invité
      if (!error.response || error.response.status >= 500) {
        return { user: null };
      }
      return rejectWithValue(
        error.response?.data || { message: 'Non authentifié' }
      );
    }
  }
);

export const deleteAccountUser = createAsyncThunk(
  'user/deleteAccount',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.deleteAccount();
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: 'Échec de la suppression du compte' }
      );
    }
  }
);
