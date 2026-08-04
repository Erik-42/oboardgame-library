import userReducer from '../reducers/user_reducer';
import {
  loginUser,
  logoutUser,
  checkAuth,
} from '../actions/user_actions';

describe('userReducer', () => {
  test('état initial non connecté avec loading', () => {
    const state = userReducer(undefined, { type: '@@INIT' });
    expect(state.logged).toBe(false);
    expect(state.user).toBeNull();
    expect(state.loading).toBe(true);
  });

  test('loginUser.fulfilled connecte l’utilisateur', () => {
    const prev = {
      logged: false,
      user: null,
      loading: true,
      error: null,
      message: null,
    };
    const next = userReducer(
      prev,
      loginUser.fulfilled(
        {
          message: 'Connexion réussie !',
          user: { id: 1, pseudo: 'Dev', email: 'dev@example.com' },
        },
        'req-1',
        { email: 'dev@example.com', password: 'Password1' }
      )
    );

    expect(next.logged).toBe(true);
    expect(next.user.pseudo).toBe('Dev');
    expect(next.loading).toBe(false);
  });

  test('checkAuth.fulfilled sans user laisse déconnecté', () => {
    const prev = {
      logged: false,
      user: null,
      loading: true,
      error: null,
      message: null,
    };
    const next = userReducer(
      prev,
      checkAuth.fulfilled({ user: null }, 'req-null', undefined)
    );

    expect(next.logged).toBe(false);
    expect(next.user).toBeNull();
    expect(next.loading).toBe(false);
  });

  test('checkAuth.rejected déconnecte sans bloquer', () => {
    const prev = {
      logged: true,
      user: { id: 1 },
      loading: true,
      error: null,
      message: null,
    };
    const next = userReducer(
      prev,
      checkAuth.rejected(null, 'req-2', undefined, { message: 'Non authentifié' })
    );

    expect(next.logged).toBe(false);
    expect(next.user).toBeNull();
    expect(next.loading).toBe(false);
  });

  test('logoutUser.fulfilled reset le state', () => {
    const prev = {
      logged: true,
      user: { id: 1, pseudo: 'Dev' },
      loading: false,
      error: null,
      message: null,
    };
    const next = userReducer(prev, logoutUser.fulfilled());

    expect(next.logged).toBe(false);
    expect(next.user).toBeNull();
    expect(next.message).toMatch(/Déconnexion/i);
  });
});
