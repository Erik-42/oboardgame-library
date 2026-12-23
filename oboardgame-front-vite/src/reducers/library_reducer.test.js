import { describe, expect, it } from 'vitest';
import libraryReducer from './library_reducer';
import userReducer from './user_reducer';
import { removeGameFromLibrary } from '../actions/library_actions';
import { sessionExpired } from '../actions/user_actions';

describe('library reducer P0', () => {
  it('retire une entrée après une suppression réussie', () => {
    const state = { games: [{ id: 1 }, { id: 2 }], loading: true, error: null };
    const result = libraryReducer(state, {
      type: removeGameFromLibrary.fulfilled.type,
      payload: { id: 1, response: {} },
    });

    expect(result.games).toEqual([{ id: 2 }]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
  });

  it('expose une erreur de suppression', () => {
    const state = { games: [{ id: 1 }], loading: true, error: null };
    const result = libraryReducer(state, {
      type: removeGameFromLibrary.rejected.type,
      payload: { message: 'Suppression impossible' },
    });

    expect(result.games).toHaveLength(1);
    expect(result.loading).toBe(false);
    expect(result.error).toBe('Suppression impossible');
  });

  it('vide les données privées lorsque la session expire', () => {
    const libraryState = { games: [{ id: 1 }], loading: true, error: null };
    const userState = {
      logged: true,
      user: { id: 1 },
      loading: false,
      error: null,
      message: null,
    };

    expect(libraryReducer(libraryState, sessionExpired())).toMatchObject({
      games: [],
      loading: false,
      error: null,
    });
    expect(userReducer(userState, sessionExpired())).toMatchObject({
      logged: false,
      user: null,
      loading: false,
    });
  });
});
