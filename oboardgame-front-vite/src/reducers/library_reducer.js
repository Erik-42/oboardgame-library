import { createReducer } from '@reduxjs/toolkit';
import {
    fetchLibrary,
    addGameToLibrary,
    updateGameInLibrary,
    removeGameFromLibrary
} from '../actions/library_actions';

const initialState = {
    games: [],
    loading: false,
    error: null,
};

const libraryReducer = createReducer(initialState, (builder) => {
    console.log('Initialisation du réducteur de bibliothèque');
    builder
        // Gérer les cas spécifiques d'abord
        .addCase(fetchLibrary.fulfilled, (state, action) => {
            state.loading = false;
            try {
                // La réponse contient directement les données dans action.payload.data
                const gamesData = action.payload?.data || [];
                state.games = Array.isArray(gamesData) ? gamesData : [];
                console.log('Library updated with', state.games.length, 'games');
            } catch (error) {
                console.error('Erreur dans fetchLibrary.fulfilled:', error);
                state.games = [];
                state.error = 'Erreur lors du chargement de la bibliothèque';
            }
        })
        .addCase(addGameToLibrary.fulfilled, (state, action) => {
            state.loading = false;
            try {
                const newGame = action.payload?.data;
                if (newGame) {
                    state.games.push(newGame);
                    console.log('Game added to library:', newGame);
                } else {
                    console.warn('addGameToLibrary.fulfilled: jeu non trouvé dans la réponse', action);
                }
            } catch (error) {
                console.error('Erreur dans addGameToLibrary.fulfilled:', error);
                state.error = 'Erreur lors de l\'ajout du jeu à la bibliothèque';
            }
        })
        .addCase(updateGameInLibrary.fulfilled, (state, action) => {
            state.loading = false;
            try {
                const updatedGame = action.payload?.data;
                if (updatedGame) {
                    const index = state.games.findIndex(game => game.id === updatedGame.id);
                    if (index !== -1) {
                        state.games[index] = updatedGame;
                        console.log('Game updated in library:', updatedGame);
                    }
                } else {
                    console.warn('updateGameInLibrary.fulfilled: jeu non trouvé dans la réponse', action);
                }
            } catch (error) {
                console.error('Erreur dans updateGameInLibrary.fulfilled:', error);
                state.error = 'Erreur lors de la mise à jour du jeu';
            }
        })
        .addCase(removeGameFromLibrary.fulfilled, (state, action) => {
            state.loading = false;
            try {
                const gameId = action.payload?.id;
                if (gameId) {
                    state.games = state.games.filter(game => game.id !== gameId);
                    console.log('Game removed from library, ID:', gameId);
                } else {
                    console.warn('removeGameFromLibrary.fulfilled: ID de jeu manquant', action);
                }
            } catch (error) {
                console.error('Erreur dans removeGameFromLibrary.fulfilled:', error);
                state.error = 'Erreur lors de la suppression du jeu';
            }
        })

        // Gérer les cas génériques ensuite
        .addMatcher(
            (action) => action.type.startsWith('library/') && action.type.endsWith('/pending'),
            (state) => {
                state.loading = true;
                state.error = null;
            }
        )
        .addMatcher(
            (action) => action.type.startsWith('library/') && action.type.endsWith('/rejected'),
            (state, action) => {
                state.loading = false;
                // Gérer à la fois les erreurs Redux Toolkit et les erreurs personnalisées
                state.error = action.error?.message || 
                             action.payload?.message || 
                             action.error || 
                             'Une erreur est survenue lors de l\'opération.';
                console.error('Erreur dans le réducteur:', action);
            }
        )
        // Gestion des actions inconnues
        .addDefaultCase((state, action) => {
            console.log('Action non gérée par le réducteur:', action);
        });
});

export default libraryReducer;
