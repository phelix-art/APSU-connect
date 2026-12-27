import { DAYS } from '@/utils/time';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_MS = 24 * 60 * 60 * 1000;

function clock(hour: number, minute: number) {
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

// Events and sessions happen in Ghana, which is on GMT all year. These always show
// Ghana time, wherever the member's phone is.

/** "6:00 PM" */
export function ghanaTime(iso: string) {
  const date = new Date(iso);
  return clock(date.getUTCHours(), date.getUTCMinutes());
}

/** "Sat 17 Jan" */
export function ghanaDay(iso: string) {
  const date = new Date(iso);
  return `${DAYS[date.getUTCDay()].slice(0, 3)} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)}`;
}

/** "Sat 17 Jan", with the year added when it is not this year. */
export function ghanaShortDate(iso: string) {
  const year = new Date(iso).getUTCFullYear();
  return year === new Date().getUTCFullYear() ? ghanaDay(iso) : `${ghanaDay(iso)} ${year}`;
}

/** "Saturday 17 January 2027" */
export function ghanaLongDate(iso: string) {
  const date = new Date(iso);
  return `${DAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

// Chat times follow the member's own phone.

/** "2:14 PM" */
export function phoneTime(iso: string) {
  const date = new Date(iso);
  return clock(date.getHours(), date.getMinutes());
}

/** "Today", "Yesterday", "Mon" within the last week, or "3 Jan". */
export function phoneDay(iso: string) {
  const date = new Date(iso);
  const midnight = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const daysAgo = Math.round((midnight(new Date()) - midnight(date)) / DAY_MS);
  if (daysAgo <= 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < 7) return DAYS[date.getDay()].slice(0, 3);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
}
