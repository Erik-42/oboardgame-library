import {
  toApiStatus,
  parsePlaytimeMinutes,
  mapBoardgameForUi,
  mapLibraryEntryForUi,
} from '../services/api';

describe('api mapping helpers', () => {
  test('toApiStatus mappe owned vers possédé', () => {
    expect(toApiStatus('owned')).toBe('possédé');
    expect(toApiStatus('souhaité')).toBe('souhaité');
    expect(toApiStatus(undefined)).toBe('possédé');
    expect(toApiStatus('statut-inconnu')).toBe('statut-inconnu');
  });

  test('parsePlaytimeMinutes lit les libellés UI', () => {
    expect(parsePlaytimeMinutes('15-30 min')).toBe(15);
    expect(parsePlaytimeMinutes('30-60 min')).toBe(30);
    expect(parsePlaytimeMinutes('1-2h')).toBe(90);
    expect(parsePlaytimeMinutes('2h+')).toBe(120);
    expect(parsePlaytimeMinutes(45)).toBe(45);
  });

  test('mapBoardgameForUi expose min_players / playtime UI', () => {
    const mapped = mapBoardgameForUi({
      id: 1,
      name: 'Catan',
      player_min: 3,
      player_max: 4,
      time: 90,
      age: 10,
      type: 'Plateau',
    });

    expect(mapped.min_players).toBe(3);
    expect(mapped.max_players).toBe(4);
    expect(mapped.players).toBe('3-4');
    expect(mapped.playtime).toBe('90 min');
    expect(mapped.description).toMatch(/Plateau/);
  });

  test('mapLibraryEntryForUi marque emprunté comme non disponible', () => {
    const entry = mapLibraryEntryForUi({
      id: 10,
      status: 'emprunté',
      boardgame: {
        id: 1,
        name: 'Azul',
        player_min: 2,
        player_max: 4,
        time: 45,
        age: 8,
        type: 'Plateau',
      },
    });

    expect(entry.available).toBe(false);
    expect(entry.boardgame.players).toBe('2-4');
  });
});
