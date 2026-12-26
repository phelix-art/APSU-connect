/** Turns any failure into words that can be shown on screen. */
export function errorMessage(error: unknown) {
  // P0001 is a message written by one of our own database functions.
  if (typeof error === 'object' && error && 'code' in error && 'message' in error) {
    if (error.code === 'P0001') return `${error.message}.`;
  }
  return 'Something went wrong. Check your internet connection and try again.';
}
