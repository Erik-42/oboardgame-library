import { createAsyncThunk } from '@reduxjs/toolkit';
import * as api from '../services/api';

// Récupérer la bibliothèque de l'utilisateur
export const fetchLibrary = createAsyncThunk(
    'library/fetchLibrary',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.getLibrary();
            return response.data; // Retourne { data: [...], status: 'success', message: '...' }
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Ajouter un jeu à la bibliothèque
export const addGameToLibrary = createAsyncThunk(
    'library/addGame',
    async (gameData, { rejectWithValue }) => {
        try {
            const response = await api.addGameToLibrary(gameData);
            return response.data; // Retourne { data: {...}, status: 'success', message: '...' }
        } catch (error) {
            return rejectWithValue(
                error.response?.data || { message: error.message || 'Erreur' }
            );
        }
    }
);

// Mettre à jour un jeu dans la bibliothèque
export const updateGameInLibrary = createAsyncThunk(
    'library/updateGame',
    async ({ id, status, borrower_name, borrowed_at, return_at }, { rejectWithValue }) => {
        try {
            const response = await api.updateGameStatus(id, status, {
                borrower_name,
                borrowed_at,
                return_at,
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || { message: error.message || 'Erreur' }
            );
        }
    }
);

// Supprimer un jeu de la bibliothèque
export const removeGameFromLibrary = createAsyncThunk(
    'library/removeGame',
    async (id, { rejectWithValue }) => {
        try {
            const response = await api.removeGameFromLibrary(id);
            // Retourne l'ID pour le supprimer du state et la réponse complète
            return { id, response: response?.data };
        } catch (error) {
            return rejectWithValue(
                error.response?.data || { message: error.message || 'Erreur' }
            );
        }
    }
);

// Récupérer la wishlist de l'utilisateur (statut "souhaité")
export const fetchWishlist = createAsyncThunk(
    'library/fetchWishlist',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.getWishlist();
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);
