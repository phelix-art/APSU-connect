export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "17:00" becomes "5 PM", "09:30" becomes "9:30 AM". */
export function formatTime(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  const suffix = hour < 12 ? 'AM' : 'PM';
  const minutes = minute ? `:${String(minute).padStart(2, '0')}` : '';
  return `${hour % 12 || 12}${minutes} ${suffix}`;
}

/** "Thu 5–8 PM" or "Sat 9 AM–12 PM". */
export function formatSlot(slot: { day: number; start_time: string; end_time: string }) {
  const start = formatTime(slot.start_time);
  const end = formatTime(slot.end_time);
  const sameHalf = start.slice(-2) === end.slice(-2);
  return `${DAYS[slot.day].slice(0, 3)} ${sameHalf ? start.slice(0, -3) : start}–${end}`;
}
