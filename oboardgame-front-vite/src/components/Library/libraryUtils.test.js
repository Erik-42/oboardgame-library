import { describe, expect, it } from 'vitest';
import {
  getPlaytimeMinutes,
  matchesPlayerFilter,
  matchesPlaytimeFilter,
} from './libraryUtils';

const playerOptions = [
  { label: '1-2 joueurs', value: '1-2' },
  { label: '1-4 joueurs', value: '1-4' },
  { label: '2-6 joueurs', value: '2-6' },
  { label: '4-8 joueurs', value: '4-8' },
];

const playtimeOptions = [
  { label: '15-30 minutes', value: '15-30 min' },
  { label: '30-60 minutes', value: '30-60 min' },
  { label: '1-2 heures', value: '1-2h' },
  { label: '2+ heures', value: '2h+' },
];

describe('library filters P0', () => {
  it('compare les plages de joueurs par chevauchement', () => {
    expect(matchesPlayerFilter({ player_min: 3, player_max: 4 }, ['1-2'], playerOptions)).toBe(false);
    expect(matchesPlayerFilter({ player_min: 3, player_max: 4 }, ['1-4'], playerOptions)).toBe(true);
    expect(matchesPlayerFilter({ player_min: 2, player_max: 5 }, ['1-2'], playerOptions)).toBe(true);
    expect(matchesPlayerFilter({ player_min: 2, player_max: 5 }, ['4-8'], playerOptions)).toBe(true);
  });

  it('compare les durées en minutes', () => {
    expect(matchesPlaytimeFilter({ time: 90 }, ['30-60 min'], playtimeOptions)).toBe(false);
    expect(matchesPlaytimeFilter({ time: 90 }, ['1-2h'], playtimeOptions)).toBe(true);
    expect(matchesPlaytimeFilter({ time: 120 }, ['2h+'], playtimeOptions)).toBe(true);
    expect(matchesPlaytimeFilter({ time: 45 }, ['30-60 min'], playtimeOptions)).toBe(true);
  });

  it('lit les durées numériques et les libellés pour le tri', () => {
    expect(getPlaytimeMinutes(120)).toBe(120);
    expect(getPlaytimeMinutes('90 min')).toBe(90);
    expect(getPlaytimeMinutes('1-2h')).toBe(90);
    expect(getPlaytimeMinutes('2h+')).toBe(120);
  });
});
