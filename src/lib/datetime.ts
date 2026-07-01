export interface DurationParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const DATE_TIME_WITH_TZ =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

const DATE_TIME_WITHOUT_TZ =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

export const parseDateTime = (value?: string): Date | null => {
  if (!value) return null;

  const normalized = value.trim().replace(' ', 'T');
  if (DATE_TIME_WITH_TZ.test(normalized)) {
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const match = normalized.match(DATE_TIME_WITHOUT_TZ);

  if (!match) {
    const fallback = new Date(normalized);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }

  const [, year, month, day, hour, minute, second = '0'] = match;
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second)
  );
};

export const formatDateTime = (value?: string): string => {
  const date = parseDateTime(value);
  if (!date) return '-';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

export const diffToDuration = (targetTimeMs: number, nowMs = Date.now()): DurationParts => {
  let diff = Math.max(0, targetTimeMs - nowMs);
  const days = Math.floor(diff / 86400000);
  diff %= 86400000;
  const hours = Math.floor(diff / 3600000);
  diff %= 3600000;
  const minutes = Math.floor(diff / 60000);
  diff %= 60000;
  const seconds = Math.floor(diff / 1000);

  return { days, hours, minutes, seconds };
};
