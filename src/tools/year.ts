/** Checked on each call, so a server that keeps running into a new year accepts that year. */
export const notInFuture = (year: number): boolean => year <= new Date().getFullYear();
export const FUTURE_YEAR = { message: 'The year is in the future.' };
