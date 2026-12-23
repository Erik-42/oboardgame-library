export const getPlayerRange = (value) => {
  const [min, max = min] = String(value ?? '')
    .split('-')
    .map((part) => Number.parseInt(part, 10));
  return {
    min: Number.isFinite(min) ? min : 1,
    max: Number.isFinite(max) ? max : Number.isFinite(min) ? min : 4,
  };
};

export const getPlaytimeMinutes = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const text = String(value ?? '');
  if (text.includes('2h+') || text.includes('2+')) return 120;
  if (text.includes('1-2h')) return 90;
  const match = text.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : 0;
};

export const getPlaytimeRange = (value) => {
  if (value === '2h+') return { min: 120, max: Infinity };
  if (value === '1-2h') return { min: 60, max: 120 };
  const values = String(value ?? '').match(/\d+/g)?.map(Number) || [];
  if (values.length >= 2) return { min: values[0], max: values[1] };
  return { min: values[0] || 0, max: values[0] || Infinity };
};

export const matchesPlayerFilter = (game, selectedValues, options) => {
  if (!selectedValues?.length) return true;
  const gameRange = getPlayerRange(
    `${game.player_min ?? game.min_players ?? 1}-${game.player_max ?? game.max_players ?? game.player_min ?? game.min_players ?? 4}`
  );

  return selectedValues.some((value) => {
    const option = options.find((item) => item.value === value);
    const selectedRange = getPlayerRange(option?.value ?? value);
    return gameRange.min <= selectedRange.max && gameRange.max >= selectedRange.min;
  });
};

export const matchesPlaytimeFilter = (game, selectedValues, options) => {
  if (!selectedValues?.length) return true;
  const minutes = getPlaytimeMinutes(game.time ?? game.playtime);

  return selectedValues.some((value) => {
    const option = options.find((item) => item.value === value);
    const range = getPlaytimeRange(option?.value ?? value);
    return minutes >= range.min && minutes <= range.max;
  });
};
