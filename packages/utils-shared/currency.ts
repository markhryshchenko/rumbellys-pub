// Money formatting by the Engine RGS currency table (studio.engine.io/docs/rgs, "DisplayBalance"):
// - every currency has its own symbol, decimals and place: "$10.00", "¥10", "10.00 kr", "10.00 SC";
// - the format does not depend on the game language (no "10,00 €" for lang=de);
// - a code that is not in the table is shown after the number with 2 decimals ("10.00 USDT");
// - a win below the smallest unit (0.002 USD) gets extra decimals, so it matches the RGS amount.

type CurrencyMeta = { symbol: string; decimals: number; symbolAfter?: boolean };

const CURRENCY_META: Record<string, CurrencyMeta> = {
	USD: { symbol: '$', decimals: 2 },
	CAD: { symbol: 'CA$', decimals: 2 },
	JPY: { symbol: '¥', decimals: 0 },
	EUR: { symbol: '€', decimals: 2 },
	RUB: { symbol: '₽', decimals: 2 },
	CNY: { symbol: 'CN¥', decimals: 2 },
	PHP: { symbol: '₱', decimals: 2 },
	INR: { symbol: '₹', decimals: 2 },
	IDR: { symbol: 'Rp', decimals: 0 },
	KRW: { symbol: '₩', decimals: 0 },
	BRL: { symbol: 'R$', decimals: 2 },
	MXN: { symbol: 'MX$', decimals: 2 },
	DKK: { symbol: 'kr', decimals: 2, symbolAfter: true },
	PLN: { symbol: 'zł', decimals: 2, symbolAfter: true },
	VND: { symbol: '₫', decimals: 0, symbolAfter: true },
	TRY: { symbol: '₺', decimals: 2 },
	CLP: { symbol: 'CLP', decimals: 0, symbolAfter: true },
	ARS: { symbol: 'ARS', decimals: 2, symbolAfter: true },
	PEN: { symbol: 'S/', decimals: 2 },
	NGN: { symbol: '₦', decimals: 2 },
	SAR: { symbol: 'SAR', decimals: 2, symbolAfter: true },
	ILS: { symbol: '₪', decimals: 2 },
	AED: { symbol: 'AED', decimals: 2, symbolAfter: true },
	TWD: { symbol: 'NT$', decimals: 2 },
	NOK: { symbol: 'kr', decimals: 2, symbolAfter: true },
	KWD: { symbol: 'KD', decimals: 3 },
	JOD: { symbol: 'JD', decimals: 3 },
	CRC: { symbol: '₡', decimals: 2 },
	TND: { symbol: 'TND', decimals: 3, symbolAfter: true },
	SGD: { symbol: 'SG$', decimals: 2 },
	MYR: { symbol: 'RM', decimals: 2 },
	OMR: { symbol: 'OMR', decimals: 3, symbolAfter: true },
	QAR: { symbol: 'QAR', decimals: 2, symbolAfter: true },
	BHD: { symbol: 'BD', decimals: 3 },
	PKR: { symbol: '₨', decimals: 2 },
	EGP: { symbol: 'EGP', decimals: 2, symbolAfter: true },
	NZD: { symbol: 'NZ$', decimals: 2 },
	BOB: { symbol: 'Bs', decimals: 2 },
	GHS: { symbol: 'GH₵', decimals: 2 },
	KES: { symbol: 'KSh', decimals: 2 },
	MAD: { symbol: 'MAD', decimals: 2, symbolAfter: true },
	BAM: { symbol: 'KM', decimals: 2 },
	ISK: { symbol: 'kr', decimals: 0, symbolAfter: true },
	TZS: { symbol: 'TSh', decimals: 2 },
	UGX: { symbol: 'USh', decimals: 0 },
	XOF: { symbol: 'CFA', decimals: 0, symbolAfter: true },
	// social coins (Stake.US)
	XGC: { symbol: 'GC', decimals: 2, symbolAfter: true },
	XSC: { symbol: 'SC', decimals: 2, symbolAfter: true },
	XEC: { symbol: 'SC', decimals: 2, symbolAfter: true },
	// crypto from the Engine self-check list ("10.000000 BTC"); not in the RGS table
	BTC: { symbol: 'BTC', decimals: 6, symbolAfter: true },
};

const DEFAULT_DIGITS = 2;
const MAX_EXTRA_DIGITS = 4;

const metaOf = (currency: string): CurrencyMeta =>
	CURRENCY_META[currency] ?? { symbol: currency, decimals: DEFAULT_DIGITS, symbolAfter: true };

// decimals of the currency: USD 2, JPY 0, KWD 3, BTC 6. Unknown codes use 2.
export const currencyDigits = (currency: string) => metaOf(currency).decimals;

// the currency's decimals, more while `value` is not shown exactly (0.001, 0.005), at most +4
export const fractionDigits = (value: number, digits: number) => {
	let result = digits;
	const isExact = (d: number) => Math.abs(Math.round(value * 10 ** d) - value * 10 ** d) < 1e-6;
	while (result < digits + MAX_EXTRA_DIGITS && !isExact(result)) result++;
	return result;
};

// the currency's decimals, more for a non-zero value that would round to zero
const nonZeroDigits = (value: number, digits: number) => {
	let result = digits;
	while (
		value !== 0 &&
		result < digits + MAX_EXTRA_DIGITS &&
		Math.round(Math.abs(value) * 10 ** result) === 0
	) {
		result++;
	}
	return result;
};

// `smallestWin`: the smallest win step for the current bet (bet x 0.1). Its decimals are used for
// every amount, so a 0.002 win on a 0.01 bet shows exactly and a count-up does not change length.
export const formatCurrency = (value: number, currency: string, smallestWin = 0) => {
	const meta = metaOf(currency);
	const digits = Math.max(
		nonZeroDigits(value, meta.decimals),
		smallestWin > 0 ? fractionDigits(smallestWin, meta.decimals) : meta.decimals,
	);
	const number = new Intl.NumberFormat('en', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
	}).format(Math.abs(value));
	const sign = value < 0 ? '-' : '';

	if (meta.symbolAfter) return `${sign}${number} ${meta.symbol}`.trim();
	return `${sign}${meta.symbol}${number}`;
};
