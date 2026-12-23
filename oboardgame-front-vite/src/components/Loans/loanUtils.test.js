import {
  formatDateInput,
  getDayKey,
  isReturnBeforeLoan,
  startOfLocalDay,
} from './loanUtils';

describe('loanUtils', () => {
  test('accepte un retour le même jour à une heure différente', () => {
    const borrowedAt = new Date(2026, 0, 10, 15, 30);
    const returnAt = new Date(2026, 0, 10, 0, 0);
    expect(isReturnBeforeLoan(returnAt, borrowedAt)).toBe(false);
  });

  test('refuse un retour la veille', () => {
    const borrowedAt = new Date(2026, 0, 10, 15, 30);
    const returnAt = new Date(2026, 0, 9, 23, 59);
    expect(isReturnBeforeLoan(returnAt, borrowedAt)).toBe(true);
  });

  test('conserve le jour calendrier des dates API et du formulaire', () => {
    expect(getDayKey('2026-01-10T00:00:00.000Z')).toBe('2026-01-10');
    expect(formatDateInput(new Date(2026, 0, 10, 15, 30))).toBe('2026-01-10');
    expect(formatDateInput(null)).toBeNull();
  });

  test('borne le Calendar au début du jour local', () => {
    const result = startOfLocalDay(new Date(2026, 0, 10, 15, 30));
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(formatDateInput(result)).toBe('2026-01-10');
  });
});
