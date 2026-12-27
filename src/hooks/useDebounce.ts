import { useEffect, useState } from 'react';

/** Waits until the value stops changing, so a search does not run on every key press. */
export function useDebounce<T>(value: T, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
