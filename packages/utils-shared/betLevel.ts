// Default bet from /wallet/authenticate (Engine: bet levels are never hardcoded).
// defaultBetLevel when it is one of the bet levels, otherwise the nearest level.
// Values are in API units (1,000,000 = 1.00).
// Bet +/- buttons: the next bet level up or down, never a value between levels and never past the
// ends. The balance is not used here: a bet the balance cannot cover is stopped before /play.
export const stepBetLevel = (betLevels: number[], current: number, direction: 1 | -1) => {
	const levels = [...betLevels].sort((a, b) => a - b);
	if (!levels.length) return current;
	if (direction > 0) return levels.find((level) => level > current) ?? levels[levels.length - 1];
	return [...levels].reverse().find((level) => level < current) ?? levels[0];
};

export const pickDefaultBet =(betLevels: number[], defaultBetLevel?: number) => {
	if (!betLevels.length) return defaultBetLevel ?? 0;
	if (defaultBetLevel === undefined) return betLevels[0];
	return betLevels.reduce((best, level) =>
		Math.abs(level - defaultBetLevel) < Math.abs(best - defaultBetLevel) ? level : best,
	);
};
