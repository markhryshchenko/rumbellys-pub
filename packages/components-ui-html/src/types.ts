export type EmitterEventModal =
	| { type: 'soundPressGeneral' }
	// a bonus is bought (games without a buy sound simply do not subscribe)
	| { type: 'soundBuyBonus' }
	| { type: 'buyBonusConfirm' }
	| { type: 'bet' }
	| { type: 'autoBet' };
