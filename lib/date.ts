const DEFAULT_TIME_ZONE = 'Asia/Tokyo';
const DEFAULT_LOCALE = 'en-CA';

export const getTodayJst = (): string => {
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    timeZone: DEFAULT_TIME_ZONE
  }).format(new Date());
};

export const toDbDate = (date: string): Date => {
  const now = new Date(date);
  return now;
};

export const toDateString = (date: Date): string => {
  return date.toISOString().slice(0, 10);
};
