import _ from 'lodash';
import type { Tween } from 'svelte/motion';

import { stateBet } from 'state-shared';
import { createEnhanceBoard, createReelForSpinning } from 'utils-slots';
import { createGetWinLevelDataByWinLevelAlias } from 'utils-shared/winLevel';

import type { GameType, RawSymbol, SymbolState } from './types';
import { PORTRAIT_UI } from 'components-ui-pixi';

import { backgroundCover, stateLayoutDerived } from './stateLayout';
import { winLevelMap } from './winLevelMap';
import { eventEmitter } from './eventEmitter';
import {
	SYMBOL_SIZE,
	BOARD_SIZES,
	INITIAL_BOARD,
	BOARD_DIMENSIONS,
	SPIN_OPTIONS_DEFAULT,
	SPIN_OPTIONS_FAST,
	INITIAL_SYMBOL_STATE,
	SCATTER_LAND_SOUND_MAP,
	REEL_FRAME,
} from './constants';
import {
	MASCOT_FLOOR,
	MASCOT_PORTRAIT_SCREEN_X,
	MASCOT_X,
	floorBackAt,
	standOnFloor,
	type MascotPlacement,
} from './mascot';

const onSymbolLand = ({ rawSymbol }: { rawSymbol: RawSymbol }) => {
	if (rawSymbol.name === 'S') {
		eventEmitter.broadcast({ type: 'soundScatterCounterIncrease' });
		eventEmitter.broadcast({
			type: 'soundOnce',
			name: SCATTER_LAND_SOUND_MAP[scatterLandIndex()],
		});
	}

	if (rawSymbol.name === 'W') {
		eventEmitter.broadcast({
			type: 'soundOnce',
			name: 'sfx_multiplier_landing',
		});
	}

	// the mug (H5) fills the mug meter only in the bonus, so it clinks only there
	if (rawSymbol.name === 'H5' && stateGame.gameType === 'freegame') {
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_mug_landing' });
	}
};

const board = _.range(BOARD_DIMENSIONS.x).map((reelIndex) => {
	const reel = createReelForSpinning({
		reelIndex,
		symbolHeight: SYMBOL_SIZE,
		initialSymbols: INITIAL_BOARD[reelIndex],
		initialSymbolState: INITIAL_SYMBOL_STATE,
		onReelStopping: () => {
			eventEmitter.broadcast({
				type: 'soundOnce',
				name: 'sfx_reel_stop_1',
				forcePlay: !stateBet.isTurbo,
			});
		},
		onSymbolLand,
	});

	reel.reelState.spinOptions = () =>
		reel.reelState.spinType === 'fast' ? SPIN_OPTIONS_FAST : SPIN_OPTIONS_DEFAULT;

	return reel;
});

export type Reel = (typeof board)[number];
export type ReelSymbol = Reel['reelState']['symbols'][number];

export type MultiplierSymbol = {
	initX: number;
	initY: number;
	symbolX: Tween<number>;
	symbolY: Tween<number>;
	rawSymbol: RawSymbol;
	symbolState: SymbolState;
	oncomplete: () => void;
};

export const stateGame = $state({
	board,
	gameType: 'basegame' as GameType,
	multiplierBoard: [] as (MultiplierSymbol | undefined)[][],
	scatterCounter: 0,
	// win presentation: symbols that are not in the shown win are darker
	symbolsDimmed: false,
});

// portrait: reels at the top under the logo, the pub scene with Rumbelly below them
const PORTRAIT_BOARD_Y = 330;
// phone landscape: the reels move left, so Rumbelly fits between the frame and the spin column
// on the right (MASCOT_X.landscape)
const LANDSCAPE_BOARD_SHIFT = -100;
// the free spins mug strip under the reels (BellyMeter stripGeometry: 0.55 + half its backing):
// his head stays under it, so the strip never covers his face
const PORTRAIT_STRIP_BOTTOM = SYMBOL_SIZE * 0.75;
// the portrait reel frame under the board (REEL_FRAME.portrait is 408 high, the board 360)
const PORTRAIT_FRAME_BOTTOM = (REEL_FRAME.portrait.height - BOARD_SIZES.height) / 2;

const boardLayout = () => ({
	x:
		stateLayoutDerived.mainLayout().width * 0.5 +
		(stateLayoutDerived.layoutType() === 'landscape' ? LANDSCAPE_BOARD_SHIFT : 0),
	y:
		stateLayoutDerived.layoutType() === 'portrait'
			? PORTRAIT_BOARD_Y
			: stateLayoutDerived.mainLayout().height * 0.5,
	anchor: { x: 0.5, y: 0.5 },
	pivot: { x: BOARD_SIZES.width / 2, y: BOARD_SIZES.height / 2 },
	...BOARD_SIZES,
});

// Rumbelly's place for the current layout and screen (Mascot, SceneDim): x is fixed next to the
// reels, his feet stand on the background's floor (MASCOT_FLOOR), worked out on the screen.
const mascotPlacement = (): MascotPlacement => {
	const layoutType = stateLayoutDerived.layoutType();
	const portrait = layoutType === 'portrait';
	const canvas = stateLayoutDerived.canvasSizes();
	const main = stateLayoutDerived.mainLayout();
	const ui = stateLayoutDerived.mainLayoutStandard();
	const board = boardLayout();
	const cover = backgroundCover(canvas, portrait);
	const floor = MASCOT_FLOOR[portrait ? 'portrait' : 'normal'];
	// scene units <-> screen px: the scene (main layout) is centred and scaled to fit
	const screenX = (value: number) => canvas.width / 2 + (value - main.width / 2) * main.scale;
	const sceneX = (value: number) => main.width / 2 + (value - canvas.width / 2) / main.scale;
	const screenY = (value: number) => canvas.height / 2 + (value - main.height / 2) * main.scale;
	// board: x / y is its centre (pivot)
	const boardRight = board.x + board.width / 2;
	const boardBottom = board.y + board.height / 2;
	const coverLeft = cover.x - cover.width / 2;
	const coverTop = cover.y - cover.height / 2;

	const feetX = portrait
		? canvas.width * MASCOT_PORTRAIT_SCREEN_X
		: screenX(
				boardRight +
					(layoutType === 'landscape' ? MASCOT_X.landscape : MASCOT_X.normal) * SYMBOL_SIZE,
			);
	const x = (sceneX(feetX) - boardRight) / SYMBOL_SIZE;

	// Portrait: the UI is bottom aligned, its rows stay free (in free spins most of them slide
	// out). His head stays under the reel frame, in free spins under the mug strip.
	const freeSpins = stateGame.gameType === 'freegame';
	const sceneBottom = freeSpins ? PORTRAIT_UI.freeSpinsSceneBottom : PORTRAIT_UI.sceneBottom;
	const headLimit = freeSpins ? PORTRAIT_STRIP_BOTTOM : PORTRAIT_FRAME_BOTTOM;
	const stand = standOnFloor({
		x: feetX,
		height: floor.height * cover.height,
		ahead: floor.ahead * cover.height,
		back: (value) =>
			coverTop + floorBackAt(floor.back, (value - coverLeft) / cover.width) * cover.height,
		feetLimit: portrait ? canvas.height - sceneBottom * ui.scale : undefined,
		headLimit: portrait ? screenY(boardBottom + headLimit) : 0,
		mirror: portrait,
	});

	const symbols = (px: number) => px / main.scale / SYMBOL_SIZE;
	return {
		mirror: portrait,
		x,
		y: symbols(stand.feet - screenY(boardBottom)),
		height: symbols(stand.height),
	};
};

const boardRaw = () =>
	board.map((reel) => reel.reelState.symbols.map((reelSymbol) => reelSymbol.rawSymbol));

const scatterLandIndex = () => {
	if (stateGame.scatterCounter > 5) return 5;
	if (stateGame.scatterCounter < 1) return 1;
	return stateGame.scatterCounter as 1 | 2 | 3 | 4 | 5;
};

const { enhanceBoard } = createEnhanceBoard();
const enhancedBoard = enhanceBoard({ board: stateGame.board });

export const { getWinLevelDataByWinLevelAlias } = createGetWinLevelDataByWinLevelAlias({
	winLevelMap,
});

export const stateGameDerived = {
	onSymbolLand,
	boardLayout,
	mascotPlacement,
	boardRaw,
	scatterLandIndex,
	enhancedBoard,
	getWinLevelDataByWinLevelAlias,
};
