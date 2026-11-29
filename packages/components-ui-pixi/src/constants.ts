import { WHITE } from 'constants-shared/colors';

export const UI_BASE_SIZE = 150;

export const UI_BASE_FONT_SIZE = UI_BASE_SIZE * 0.3;

export const UI_COLORS = {
	fill: 0x000000,
	// dense enough to read on the light bar and floor of the pub (was 0.45: the buttons got lost)
	fillAlpha: 0.7,
	// the spin button: the most important one, the densest
	spinFillAlpha: 0.85,
	ring: 0xffffff,
	icon: 0xffffff,
	// hover ring, active icon (turbo / autoplay on)
	accent: 0xffc83c,
	// buy bonus button
	bonusFill: 0xb3261e,
};

export const UI_TEXT_STYLES = {
	labelStyle: {
		fontSize: UI_BASE_FONT_SIZE,
		fill: WHITE,
	},
	amountStyle: {
		fontSize: UI_BASE_FONT_SIZE,
		fill: WHITE,
	},
};

// desktop
export const DESKTOP_BASE_SIZE = UI_BASE_SIZE * 0.9;

export const DESKTOP_BACKGROUND_WIDTH_LIST = [
	DESKTOP_BASE_SIZE * (188 / 116),
	800,
	350,
	DESKTOP_BASE_SIZE * (340 / 116),
];

// portrait
export const PORTRAIT_BASE_SIZE = UI_BASE_SIZE * 1.32;

// Portrait phone UI (LayoutPortrait), in the standard 1080 x 1920 space, bottom aligned.
// `*Y` = distance of a row's centre above the bottom edge. Thumb zone rules (Apple HIG /
// Material, one-handed use): the main action is big, bottom centre; the rarer buttons are
// smaller and further away; touch areas are at least 44 pt (150 * scale here = 44-48 pt on
// a 375-430 pt wide phone).
//   row 1: [-]  [  SPIN  ]  [+]
//   row 2: [BUY BONUS]  [auto]  [turbo]  [menu]
//   row 3: BALANCE $..    WIN $..    BET $..   (screen wide, LayoutPortrait)
export const PORTRAIT_UI = {
	spinY: 395,
	spinScale: 1.6, // 150 -> 240 (the old spin was 150)
	stepX: 255, // - / + from the centre
	stepScale: 0.95,
	buttonsY: 190,
	buttonsX: 150, // autoplay / turbo from the centre
	buttonsScale: 0.9,
	menuX: 1080 - 105,
	// the buy bonus flag hangs from the top of row 2 (the desktop banner, smaller)
	banner: { x: 125, top: 345, scale: 0.68 },
	infoY: 52,
	infoX: 45, // balance from the left screen edge, bet up to the right one
	// Where the game scene may come down to (Rumbelly's feet), above the bottom edge:
	// the top of row 2 (the buy bonus flag; row 1 buttons may lie over his legs), and in free
	// spins, when rows 1 and 2 slide out, the top of the bottom line.
	sceneBottom: 345 + 10,
	freeSpinsSceneBottom: 52 + 45,
};

// landscape
export const LANDSCAPE_BASE_SIZE = UI_BASE_SIZE * 1.1;

export const LANDSCAPE_BACKGROUND_WIDTH_LIST = [
	LANDSCAPE_BASE_SIZE * (188 / 116),
	1000,
	LANDSCAPE_BASE_SIZE * (373 / 116),
];

// desktop
export const TABLET_BASE_SIZE = UI_BASE_SIZE * 1.2;

export const TABLET_BACKGROUND_WIDTH_LIST = [
	TABLET_BASE_SIZE * (188 / 116),
	650,
	350,
	TABLET_BASE_SIZE * (340 / 116),
];
