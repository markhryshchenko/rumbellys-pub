import { describe, expect, it } from 'vitest';

import {
	createMascotQueue,
	mascotFrameGeometry,
	mascotFrameKey,
	MASCOT_ASPECT,
	MASCOT_CLIPS,
	MASCOT_FLOOR,
	MASCOT_X,
	mascotSpot,
	floorBackAt,
	standOnFloor,
	type MascotClip,
} from './mascot';

describe('floorBackAt', () => {
	const back: [number, number][] = [
		[0.2, 0.5],
		[0.6, 0.7],
	];

	it('runs straight between the points and stays flat past the ends', () => {
		expect(floorBackAt(back, 0.4)).toBeCloseTo(0.6);
		expect(floorBackAt(back, 0)).toBe(0.5);
		expect(floorBackAt(back, 1)).toBe(0.7);
	});

	it('has floor lines from left to right inside the pictures', () => {
		for (const floor of Object.values(MASCOT_FLOOR)) {
			const xs = floor.back.map(([x]) => x);
			expect(xs).toEqual([...xs].sort((a, b) => a - b));
			for (const [x, y] of floor.back) {
				expect(x).toBeGreaterThanOrEqual(0);
				expect(y).toBeLessThanOrEqual(1);
			}
		}
	});
});

describe('standOnFloor', () => {
	const flat = () => 500; // the floor's back edge at y 500 everywhere

	it('stands him in front of the back edge', () => {
		expect(standOnFloor({ x: 100, height: 200, ahead: 30, back: flat })).toEqual({
			feet: 530,
			height: 200,
		});
	});

	it('goes up for the UI, but never above the floor', () => {
		const up = { x: 100, height: 200, ahead: 30, back: flat };
		expect(standOnFloor({ ...up, feetLimit: 510 }).feet).toBe(510);
		expect(standOnFloor({ ...up, feetLimit: 400 }).feet).toBe(500);
	});

	it('takes the back edge behind both boots (a barrel behind one of them)', () => {
		const barrel = (x: number) => (x > 120 ? 560 : 500);
		// boots from x - 0.18 * 200 to x + 0.21 * 200: the right one is over x 120
		expect(standOnFloor({ x: 100, height: 200, ahead: 30, back: barrel }).feet).toBe(590);
	});

	it('swaps the boots when he is mirrored', () => {
		// a barrel right of x 130; facing left, his right boot reaches x + 0.21 * 200,
		// mirrored only x + 0.18 * 200
		const barrel = (x: number) => (x > 130 ? 560 : 500);
		const options = { x: 100, height: 200, ahead: 30, back: barrel };
		expect(standOnFloor(options).feet).toBe(590);
		expect(standOnFloor({ ...options, x: 110 }).feet).toBe(590); // right boot at 152
		expect(standOnFloor({ ...options, x: 90, mirror: true }).feet).toBe(530); // ends at 126
	});

	it('gets smaller instead of putting his head over the limit', () => {
		const fit = standOnFloor({ x: 100, height: 200, ahead: 30, back: flat, headLimit: 400 });
		expect(fit).toEqual({ feet: 530, height: 130 });
	});
});

// every clip with frames, so the queue logic can be tested before the art exists
const clips = Object.fromEntries(
	Object.entries(MASCOT_CLIPS).map(([name, info]) => [name, { ...info, count: 10 }]),
) as typeof MASCOT_CLIPS;

describe('mascot queue', () => {
	it('leaves idle at once for any event clip', () => {
		const queue = createMascotQueue(clips);
		expect(queue.request('drink')).toBe('drink');
		expect(queue.current()).toBe('drink');
	});

	it('does not restart the clip that is playing', () => {
		const queue = createMascotQueue(clips);
		queue.request('drink');
		expect(queue.request('drink')).toBeNull();
		expect(queue.pending()).toBeNull();
	});

	it('lets a more important clip cut a less important one', () => {
		const queue = createMascotQueue(clips);
		queue.request('drink');
		expect(queue.request('bigWin')).toBe('bigWin');
		expect(queue.finish()).toBe('idle'); // the cut drink is not replayed
	});

	it('keeps a less important clip waiting, then plays it', () => {
		const queue = createMascotQueue(clips);
		queue.request('bigWin');
		expect(queue.request('cheer')).toBeNull();
		expect(queue.pending()).toBe('cheer');
		expect(queue.finish()).toBe('cheer');
		expect(queue.finish()).toBe('idle');
	});

	it('keeps only the most important waiting clip', () => {
		const queue = createMascotQueue(clips);
		queue.request('bigWin');
		queue.request('drink');
		queue.request('cheer');
		queue.request('drink');
		expect(queue.pending()).toBe('cheer');
	});

	it('starts the fidget only from idle', () => {
		const queue = createMascotQueue(clips);
		expect(queue.request('fidget')).toBe('fidget');
		queue.finish();
		queue.request('drink');
		expect(queue.request('fidget')).toBeNull();
		expect(queue.pending()).toBeNull(); // a missed fidget is not kept
	});

	it('lets an event wait for the end of the fidget', () => {
		const queue = createMascotQueue(clips);
		queue.request('fidget');
		expect(queue.request('bigWin')).toBeNull();
		expect(queue.current()).toBe('fidget');
		expect(queue.finish()).toBe('bigWin');
	});

	it('reacts to a medium win at once from idle, after a drink in free spins', () => {
		const queue = createMascotQueue(clips);
		expect(queue.request('win')).toBe('win');
		queue.finish();
		queue.request('drink');
		expect(queue.request('win')).toBeNull();
		expect(queue.finish()).toBe('win');
	});

	it('ignores clips without frames', () => {
		// a clip whose art is not made yet (count 0) shows the static picture
		const queue = createMascotQueue({ ...clips, bigWin: { ...clips.bigWin, count: 0 } });
		expect(queue.request('bigWin')).toBeNull();
		expect(queue.current()).toBe('idle');
	});

	it('has frames for every event clip', () => {
		const events: MascotClip[] = ['fidget', 'win', 'drink', 'cheer', 'fsTrigger', 'bigWin'];
		for (const clip of events) expect(MASCOT_CLIPS[clip].count).toBeGreaterThan(0);
	});

	it('places a frame with margins over the static picture', () => {
		const plain = mascotFrameGeometry(100);
		expect(plain.anchor).toEqual({ x: 0.5, y: 1 });
		expect(plain.width).toBeCloseTo(100 * MASCOT_ASPECT);

		const margin = { left: 0.1, top: 0.2, right: 0.05, bottom: 0 };
		const big = mascotFrameGeometry(100, margin);
		expect(big.height).toBeCloseTo(120);
		// the static picture's feet (bottom centre) stay at the anchor
		expect(big.anchor.x * big.width).toBeCloseTo(10 + (100 * MASCOT_ASPECT) / 2);
		expect(big.anchor.y * big.height).toBeCloseTo(20 + 100);
	});

	it('keeps him (and a mug above his head) in the bright spot of the popups veil', () => {
		const board = { width: 500, height: 300 };
		const placements = Object.values(MASCOT_X).flatMap((x) =>
			[1.5, 2.5, 4].map((height) => ({ x, y: 1.5, height })),
		);
		for (const placement of placements) {
			const spot = mascotSpot(placement, 100, board);
			const feet = { x: board.width + placement.x * 100, y: board.height + placement.y * 100 };
			const height = placement.height * 100;
			// is a point inside the clear ellipse (no veil)?
			const clear = (x: number, y: number) =>
				((x - spot.x) / spot.clear.x) ** 2 + ((y - spot.y) / spot.clear.y) ** 2 <= 1;
			expect(clear(feet.x, feet.y)).toBe(true);
			expect(clear(feet.x, feet.y - height)).toBe(true); // head
			// the highest mug of all clips
			const top = Math.max(...Object.values(MASCOT_CLIPS).map((info) => info.margin?.top ?? 0));
			expect(clear(feet.x, feet.y - height * (1 + top))).toBe(true);
			expect(spot.outer.x).toBeGreaterThan(spot.clear.x);
			expect(spot.outer.y).toBeGreaterThan(spot.clear.y);
		}
	});

	it('builds frame keys like the sprite sheets', () => {
		expect(mascotFrameKey('drink', 3)).toBe('mascotDrink_03');
	});
});
