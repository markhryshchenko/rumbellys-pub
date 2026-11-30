import { stateI18nDerived } from 'state-shared';

export const i18nDerived = {
	bet: () => stateI18nDerived.translate('BET'),
	max: () => stateI18nDerived.translate('MAX'),
	betMenu: () => stateI18nDerived.translate('BET MENU'),
	selectYourBet: () => stateI18nDerived.translate('SELECT YOUR BET'),
	confirm: () => stateI18nDerived.translate('CONFIRM'),
	masterVolume: () => stateI18nDerived.translate('MASTER VOLUME'),
	musicVolume: () => stateI18nDerived.translate('MUSIC VOLUME'),
	soundEffectVolume: () => stateI18nDerived.translate('SOUND EFFECT VOLUME'),
	autoSpins: () => stateI18nDerived.translate('AUTO SPINS'),
	numberOfRounds: () => stateI18nDerived.translate('NUMBER OF ROUNDS'),
	advanced: () => stateI18nDerived.translate('ADVANCED'),
	singleWinLimit: () => stateI18nDerived.translate('SINGLE WIN LIMIT'),
	lossLimit: () => stateI18nDerived.translate('LOSS LIMIT'),
	startAutoplay: () => stateI18nDerived.translate('START AUTOPLAY'),
	notification: () => stateI18nDerived.translate('NOTIFICATION'),
	autoSpinsStopInfo: () => stateI18nDerived.translate('AUTO PLAY HAS STOPPED DUE TO'),
	insufficientFunds: () => stateI18nDerived.translate('INSUFFICIENT FUNDS TO PLACE THIS BET. PLEASE ADD FUNDS TO YOUR ACCOUNT OR LOWER THE BET LEVEL.'),
	// error window (ModalError): one text per RGS error code, no restricted words for social mode
	errorGeneral: () => stateI18nDerived.translate('SOMETHING WENT WRONG. PLEASE RELOAD THE GAME.'),
	errorNotAccepted: () =>
		stateI18nDerived.translate('THE REQUEST WAS NOT ACCEPTED. PLEASE RELOAD THE GAME.'),
	errorLimit: () =>
		stateI18nDerived.translate('YOUR LIMIT HAS BEEN REACHED. PLEASE CHECK THE LIMITS ON YOUR ACCOUNT.'),
	errorTooManyRequests: () =>
		stateI18nDerived.translate('TOO MANY REQUESTS. PLEASE TRY AGAIN IN A MOMENT.'),
	modeMaxBet: (max: string) =>
		stateI18nDerived.translate(
			'THIS BET IS ABOVE THE LIMIT FOR THIS MODE ({max}). PLEASE LOWER THE BET LEVEL.',
			{ max },
		),
	lossLimitReached: () => stateI18nDerived.translate('LOSS LIMIT REACHED'),
	singleWinLimitReached: () => stateI18nDerived.translate('SINGLE WIN LIMIT REACHED'),
	settings: () => stateI18nDerived.translate('SETTINGS'),
};
