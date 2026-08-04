import { describe, expect, it } from 'vitest';
import { mapBoardgameForUi } from './api';

describe('catalogue mapping', () => {
  it('prépare un jeu API pour les cartes catalogue', () => {
    const mapped = mapBoardgameForUi({
      id: 11,
      name: 'Catan',
      player_min: 3,
      player_max: 4,
      time: 90,
      age: 10,
      type: 'Plateau',
    });

    expect(mapped.min_players).toBe(3);
    expect(mapped.max_players).toBe(4);
    expect(mapped.playtime).toBe('90 min');
    expect(mapped.description).toMatch(/Plateau/);
  });
});
