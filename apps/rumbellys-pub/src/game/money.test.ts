import { describe, expect, it } from 'vitest';

import { currencyDigits, formatCurrency } from 'utils-shared/currency';
import { pickDefaultBet, stepBetLevel } from 'utils-shared/betLevel';

// Engine review: currency decimals, social coins, sub-cent wins, default bet from authenticate
describe('formatCurrency', () => {
	it('uses the decimals of the currency', () => {
		expect(formatCurrency(1, 'USD')).toBe('$1.00');
		expect(formatCurrency(1234.5, 'EUR')).toBe('€1,234.50');
		expect(formatCurrency(100, 'JPY')).toBe('¥100');
		expect(currencyDigits('JPY')).toBe(0);
		expect(currencyDigits('MXN')).toBe(2);
	});

	it('shows social coins after the number, without "$"', () => {
		expect(formatCurrency(10, 'XSC')).toBe('10.00 SC');
		expect(formatCurrency(2500, 'XGC')).toBe('2,500.00 GC');
		expect(formatCurrency(10, 'XEC')).toBe('10.00 SC');
	});

	it('follows the Engine RGS currency table', () => {
		expect(formatCurrency(10, 'CAD')).toBe('CA$10.00');
		expect(formatCurrency(10, 'MXN')).toBe('MX$10.00');
		expect(formatCurrency(10, 'DKK')).toBe('10.00 kr');
		expect(formatCurrency(10, 'PLN')).toBe('10.00 zł');
		expect(formatCurrency(10, 'IDR')).toBe('Rp10');
		expect(formatCurrency(10, 'VND')).toBe('10 ₫');
		expect(formatCurrency(10, 'KWD')).toBe('KD10.000');
		expect(formatCurrency(10, 'AED')).toBe('10.00 AED');
		expect(formatCurrency(10, 'BTC')).toBe('10.000000 BTC');
		expect(formatCurrency(-2.5, 'USD')).toBe('-$2.50');
	});

	it('adds decimals for wins below the smallest unit', () => {
		expect(formatCurrency(0.004, 'USD')).toBe('$0.004');
		expect(formatCurrency(0.00012, 'XSC')).toBe('0.0001 SC');
		expect(formatCurrency(0.4, 'JPY')).toBe('¥0.4');
		expect(formatCurrency(0, 'USD')).toBe('$0.00');
	});

	it('uses the decimals of the smallest win (bet x 0.1) for every amount', () => {
		// 0.01 bet: wins go in 0.001 steps, the count-up keeps one length
		expect(formatCurrency(0.002, 'USD', 0.001)).toBe('$0.002');
		expect(formatCurrency(0.015, 'USD', 0.001)).toBe('$0.015');
		expect(formatCurrency(1.23456, 'USD', 0.001)).toBe('$1.235');
		// 0.07 bet (floating point: 0.07 * 0.1 = 0.007000000000000001)
		expect(formatCurrency(0.07, 'USD', 0.07 * 0.1)).toBe('$0.070');
		// 0.10 bet and more: the currency's own decimals
		expect(formatCurrency(0.02, 'USD', 0.01)).toBe('$0.02');
		expect(formatCurrency(5, 'JPY', 10)).toBe('¥5');
	});

	it('shows an unknown currency code after the number', () => {
		expect(formatCurrency(1, 'USDT')).toBe('1.00 USDT');
		expect(formatCurrency(1, 'invalid')).toBe('1.00 invalid');
		expect(formatCurrency(1, '')).toBe('1.00');
	});
});

describe('stepBetLevel', () => {
	const levels = [1, 2, 5, 10];

	it('steps to the next level up and down', () => {
		expect(stepBetLevel(levels, 2, 1)).toBe(5);
		expect(stepBetLevel(levels, 2, -1)).toBe(1);
	});

	it('stops at both ends', () => {
		expect(stepBetLevel(levels, 10, 1)).toBe(10);
		expect(stepBetLevel(levels, 1, -1)).toBe(1);
	});

	it('goes back onto a level from a value between levels', () => {
		expect(stepBetLevel(levels, 3.37, 1)).toBe(5);
		expect(stepBetLevel(levels, 3.37, -1)).toBe(2);
	});

	it('does not need sorted levels', () => {
		expect(stepBetLevel([5, 1, 10, 2], 2, 1)).toBe(5);
	});
});

describe('pickDefaultBet', () => {
	const levels = [100_000, 200_000, 1_000_000, 5_000_000];

	it('uses defaultBetLevel when it is a bet level', () => {
		expect(pickDefaultBet(levels, 1_000_000)).toBe(1_000_000);
	});

	it('uses the nearest level otherwise', () => {
		expect(pickDefaultBet(levels, 900_000)).toBe(1_000_000);
		expect(pickDefaultBet(levels, 150_000)).toBe(100_000);
	});

	it('uses the smallest level without defaultBetLevel', () => {
		expect(pickDefaultBet(levels)).toBe(100_000);
	});
});
