export const SMALLEST_FIAT_UNIT = 0.01;
export const API_AMOUNT_MULTIPLIER = 1000000; // In API, amount 1000000 is 1 dollar.
export const BOOK_AMOUNT_MULTIPLIER = 100; // In books, amount 100 is 1 dollar.
// Every payout of Rumbelly's Pub is a multiple of 0.1x (lookup tables), so wins need the decimals
// of bet x 0.1: a 0.01 bet wins 0.001 steps (Engine RGS docs, "Minimum bet sizes").
export const SMALLEST_WIN_MULTIPLIER = 0.1;
export const MOST_USED_BET_INDEXES = [
	0, 2, 5, 7, 10, 13, 15, 16, 20, 23, 25, 26, 28, 29, 30, 32, 36, 37, 38,
];
