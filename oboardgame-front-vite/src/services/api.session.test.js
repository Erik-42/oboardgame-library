import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, AUTH_EXPIRED_EVENT } from './api';

const unauthorizedAdapter = async (config) => {
  const error = new Error('Unauthorized');
  error.config = config;
  error.response = {
    status: 401,
    statusText: 'Unauthorized',
    data: { message: 'Session expirée' },
    headers: {},
    config,
  };
  throw error;
};

const createStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    clear: () => values.clear(),
  };
};

describe('API session P0', () => {
  let storage;

  beforeEach(() => {
    storage = createStorage();
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: storage,
    });
    vi.stubGlobal('localStorage', storage);
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    storage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('nettoie la session et émet un événement sur un 401 hors page auth', async () => {
    window.history.pushState({}, '', '/library');
    storage.setItem('user', JSON.stringify({ id: 1 }));
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    await expect(
      apiClient.get('/private', { adapter: unauthorizedAdapter })
    ).rejects.toMatchObject({ response: { status: 401 } });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(storage.getItem('user')).toBeNull();
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });

  it('ne émet pas d’événement d’expiration sur la page de login', async () => {
    window.history.pushState({}, '', '/login');
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    await expect(
      apiClient.post('/login', {}, { adapter: unauthorizedAdapter })
    ).rejects.toMatchObject({ response: { status: 401 } });

    expect(listener).not.toHaveBeenCalled();
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });
});
