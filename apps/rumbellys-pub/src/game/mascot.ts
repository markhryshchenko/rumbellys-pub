// Rumbelly's animations: frame clips (MJ Animate -> art/tools pipeline -> sprite sheets).
//
// How clips change without a jerk:
// - every clip starts and ends in the same pose as rumbelly.webp (MJ Animate starts from it,
//   `--loop` brings the last frame back to it);
// - idle is the calm pose (the static picture), so it can be left at any moment;
// - now and then idle plays a "fidget" (he turns to the viewer and laughs); an event that comes
//   during it waits for its end (~2 s) instead of cutting it in the middle of the move;
// - the switch is a short crossfade (Mascot.svelte);
// - an event clip does not restart itself and is not cut by a less important one (queue below).

export type MascotClip =
	| 'idle'
	| 'fidget'
	| 'win'
	| 'drink'
	| 'cheer'
	| 'fsTrigger'
	| 'bigWin';

export type MascotClipInfo = {
	prefix: string; // frame keys "<prefix>_00", "<prefix>_01", ...
	count: number; // 0: no frames yet, the static picture is shown and events are ignored
	fps: number;
	loop: boolean;
	priority: number; // a clip can cut a playing clip of a lower priority
	waitForEnd?: boolean; // never cut: other clips wait until it ends
	// the clip leaves the sprite's picture (a mug lifted above the head): its frames are bigger by
	// these margins, as parts of the sprite's height (mascot_anim.py prints them)
	margin?: MascotMargin;
};

export type MascotMargin = { left: number; top: number; right: number; bottom: number };

export const MASCOT_ASPECT = 574 / 768; // rumbelly.webp

// Where Rumbelly stands, in symbols: x / y are his feet (anchor bottom centre) from the board's
// right / bottom edge, height is the static picture's height. He faces left.
// `mirror`: he faces right (portrait: he stands left, on the open floor, and looks at the bar).
export type MascotPlacement = { height: number; x: number; y: number; mirror?: boolean };

// x of his feet from the board's right edge, in symbols. y and height come from the floor of the
// background (standOnFloor): the background covers the screen and the scene is fitted into it,
// so only the background knows where its floor is on a given screen.
export const MASCOT_X = {
	normal: 2.07, // right of the reels
	// phone landscape: between the frame and the spin column (the reels move left: BOARD_SHIFT)
	landscape: 1.62,
};
// Portrait: under the reels, left, on the open floor left of the bar, mirrored (faces the bar).
// x of his feet as a part of the screen width: the floor is the background's, and a wider screen
// shows more of it (with the reels' x he would walk into the bar on a near square window).
export const MASCOT_PORTRAIT_SCREEN_X = 0.25;

// The floor of each background picture, as parts of its width / height (x, y).
// `back`: where the floor meets the walls, the bar and the barrels in front of it, left to
// right. His boots never stand above it: there he would hang in the air or stand inside the bar.
// `ahead`: he stands this much in front of it. `height`: his height (perspective of the picture).
export type MascotFloor = { back: [number, number][]; ahead: number; height: number };
export const MASCOT_FLOOR: Record<'normal' | 'portrait', MascotFloor> = {
	// bg_landscape.webp: the back wall, barrel 1, barrel 2, the bar coming to the viewer
	normal: {
		back: [
			[0.25, 0.69],
			[0.6, 0.7],
			[0.63, 0.81],
			[0.72, 0.81],
			[0.75, 0.91],
			[0.84, 0.91],
			[0.93, 0.975],
			[1, 1],
		],
		ahead: 0.025,
		height: 0.5,
	},
	// bg_portrait.webp: the bar's left end, barrel 1, barrel 2, the bar on the right
	portrait: {
		back: [
			[0, 0.6],
			[0.28, 0.6],
			[0.35, 0.665],
			[0.48, 0.665],
			[0.54, 0.71],
			[0.7, 0.71],
			[0.85, 0.735],
			[1, 0.745],
		],
		// well in front of the barrels: the open floor in the middle of the room (the spin row
		// above the bottom UI usually stops him earlier, see standOnFloor's feetLimit)
		ahead: 0.11,
		height: 0.3,
	},
};

// his boots, from the feet anchor (bottom centre), as parts of his height (rumbelly.webp)
export const MASCOT_BOOTS = { left: -0.18, right: 0.21 };

// y of the floor's back edge at x (parts of the picture), straight lines between the points
export const floorBackAt = (back: [number, number][], x: number) => {
	if (x <= back[0][0]) return back[0][1];
	for (let i = 1; i < back.length; i++) {
		const [x0, y0] = back[i - 1];
		const [x1, y1] = back[i];
		if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
	}
	return back[back.length - 1][1];
};

// Stands him on the floor, everything in screen px (y down). `back(x)`: the floor's back edge.
// His feet go `ahead` in front of it, but up (not over the back edge) when the UI below him
// (`feetLimit`) needs the room. `headLimit`: his head stays under it, he gets smaller instead
// (portrait: the mug strip under the reels).
export const standOnFloor = (options: {
	x: number;
	height: number;
	ahead: number;
	back: (x: number) => number;
	feetLimit?: number;
	headLimit?: number;
	mirror?: boolean;
}) => {
	const { x, height, ahead, back, feetLimit = Infinity, headLimit = -Infinity } = options;
	// the back edge behind both boots (a barrel behind one boot counts); mirrored, they swap sides
	const side = options.mirror ? -1 : 1;
	const boots = [0, 0.25, 0.5, 0.75, 1].map(
		(t) =>
			x + side * height * (MASCOT_BOOTS.left + t * (MASCOT_BOOTS.right - MASCOT_BOOTS.left)),
	);
	const backY = Math.max(...boots.map(back));
	const feet = Math.max(Math.min(backY + ahead, feetLimit), backY);
	return { feet, height: Math.max(0, Math.min(height, feet - headLimit)) };
};

// The bright spot the popups' dark veil leaves around him (free spins popups, big win), in board
// units (`size` = one symbol). Inside `clear` the veil is gone, it grows back up to `outer`.
// The ellipse also takes in a mug lifted above his head (cheer, big win).
export const mascotSpot = (
	placement: MascotPlacement,
	size: number,
	board: { width: number; height: number },
) => {
	const height = placement.height * size;
	return {
		x: board.width + placement.x * size,
		y: board.height + placement.y * size - height * 0.62,
		clear: { x: height * 0.45, y: height * 0.65 },
		outer: { x: height * 0.62, y: height * 0.83 },
	};
};

// Size and anchor of a frame, so the sprite's area inside it lies exactly where the static picture
// is (feet at the anchor, the same scale). `height` is the static picture's height.
export const mascotFrameGeometry = (height: number, margin?: MascotMargin) => {
	const m = margin ?? { left: 0, top: 0, right: 0, bottom: 0 };
	const width = MASCOT_ASPECT + m.left + m.right;
	const full = 1 + m.top + m.bottom;
	return {
		width: height * width,
		height: height * full,
		anchor: { x: (m.left + MASCOT_ASPECT / 2) / width, y: (m.top + 1) / full },
	};
};

// frames: art/tools/mascot_anim.py (sheets <prefix>1, <prefix>2, ... in assets.ts)
export const MASCOT_CLIPS: Record<MascotClip, MascotClipInfo> = {
	idle: { prefix: 'mascotIdle', count: 0, fps: 12, loop: true, priority: 0 },
	// art/rumbelly_idle.mp4 frames 18-72, every 2nd
	fidget: { prefix: 'mascotFidget', count: 28, fps: 12, loop: false, priority: 0, waitForEnd: true },
	// a medium win (not small: those come every spin or two; big wins have their own clip);
	// art/rumbelly_win.mp4 frames 12-34 every 2nd, then 18-12 backwards (MJ took 2 more seconds
	// to lower the hand): a thumbs up with a grin, the hand goes straight back down
	win: {
		prefix: 'mascotWin',
		count: 16,
		fps: 12,
		loop: false,
		priority: 1,
		margin: { left: 0.0078, top: 0, right: 0.0065, bottom: 0 },
	},
	// a mug lands; art/rumbelly_drink.mp4 frames 12-48 every 2nd: the gulp ends with the mug
	// almost back in place (later the clip lowers it elsewhere and MJ drew foam drops)
	drink: {
		prefix: 'mascotDrink',
		count: 19,
		fps: 12,
		loop: false,
		priority: 1,
		margin: { left: 0.013, top: 0.1133, right: 0.0352, bottom: 0 },
	},
	// new multiplier, FS end; art/rumbelly_cheer.mp4 frames 14-76 every 2nd: a toast with the mug
	// high above his head, laughing, back to the start pose
	cheer: {
		prefix: 'mascotCheer',
		count: 32,
		fps: 12,
		loop: false,
		priority: 2,
		margin: { left: 0.013, top: 0.2005, right: 0.0703, bottom: 0 },
	},
	// 3+ barrels (free spins intro); art/rumbelly_fs_trigger.mp4 frames 13-95 every 2nd: "Oho!",
	// he waves the viewer in with his free hand, laughs, back to the start pose
	fsTrigger: {
		prefix: 'mascotFsTrigger',
		count: 42,
		fps: 12,
		loop: false,
		priority: 3,
		margin: { left: 0.0521, top: 0.0078, right: 0.0846, bottom: 0 },
	},
	// art/rumbelly_bigwin.mp4 frames 12-100 every 2nd: a big laugh, the mug high up, a kick, a gulp,
	// beer splashes, back to the start pose. Where the mug left the video, mascot_anim.py --crowns
	// redrew the top of the foam
	bigWin: {
		prefix: 'mascotBigWin',
		count: 45,
		fps: 12,
		loop: false,
		priority: 4,
		margin: { left: 0.0833, top: 0.224, right: 0.0833, bottom: 0 },
	},
};

export const MASCOT_CROSSFADE_MS = 150;
// idle plays the fidget after a random pause in this range
export const MASCOT_FIDGET_PAUSE_MS = { min: 8000, max: 12000 };

export const hasFrames = (clip: MascotClip, clips = MASCOT_CLIPS) => clips[clip].count > 0;

export const mascotFrameKey = (clip: MascotClip, frame: number, clips = MASCOT_CLIPS) =>
	`${clips[clip].prefix}_${String(frame).padStart(2, '0')}`;

// Which clip plays now and which one waits. Only one clip waits: the most important one.
export const createMascotQueue = (clips = MASCOT_CLIPS) => {
	let current: MascotClip = 'idle';
	let pending: MascotClip | null = null;

	return {
		current: () => current,
		pending: () => pending,
		// an event wants a clip; returns the clip to switch to now, or null (it waits or is dropped)
		request(clip: MascotClip): MascotClip | null {
			if (clip === 'idle' || !hasFrames(clip, clips)) return null;
			// the fidget only starts from idle, it never waits
			if (clip === 'fidget') {
				if (current !== 'idle') return null;
				current = clip;
				return clip;
			}
			const canCut = !clips[current].waitForEnd && clips[clip].priority > clips[current].priority;
			if (current === 'idle' || canCut) {
				current = clip;
				if (pending && clips[pending].priority <= clips[clip].priority) pending = null;
				return clip;
			}
			// the same clip is playing: no restart (5 mugs in one spin = one drink)
			if (clip === current) return null;
			if (pending === null || clips[clip].priority > clips[pending].priority) pending = clip;
			return null;
		},
		// the playing clip has ended; returns the next one (the waiting clip or idle)
		finish(): MascotClip {
			current = pending ?? 'idle';
			pending = null;
			return current;
		},
	};
};
