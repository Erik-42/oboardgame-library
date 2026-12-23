const DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})/;

export const toDateOrNull = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'string') {
    const match = DATE_PREFIX.exec(value);
    if (match) {
      const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      return Number.isNaN(date.getTime()) ? null : date;
    }
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const getDayKey = (value) => {
  if (typeof value === 'string') {
    const match = DATE_PREFIX.exec(value);
    if (match) return match[0];
  }
  const date = toDateOrNull(value);
  if (!date) return null;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const formatDateInput = (value) => getDayKey(value);

export const isReturnBeforeLoan = (returnAt, borrowedAt) => {
  const returnDay = getDayKey(returnAt);
  const borrowedDay = getDayKey(borrowedAt);
  return Boolean(returnDay && borrowedDay && returnDay < borrowedDay);
};

export const startOfLocalDay = (value) => {
  const date = toDateOrNull(value);
  return date
    ? new Date(date.getFullYear(), date.getMonth(), date.getDate())
    : null;
};
