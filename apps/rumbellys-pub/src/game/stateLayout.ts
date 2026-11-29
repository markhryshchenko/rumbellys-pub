import { createLayout } from 'utils-layout';

// width / height of static/assets/sprites/background/bg_*.webp
export const BACKGROUND_RATIO = {
	normal: 2560 / 1280,
	portrait: 1440 / 2569,
};

// The background picture covers the canvas: keeps its ratio, what does not fit is cropped.
// Its rect on the screen (x / y: centre).
export const backgroundCover = (canvas: { width: number; height: number }, portrait: boolean) => {
	const ratio = portrait ? BACKGROUND_RATIO.portrait : BACKGROUND_RATIO.normal;
	const fitHeight = canvas.width / canvas.height < ratio;
	return {
		x: canvas.width / 2,
		y: canvas.height / 2,
		width: fitHeight ? canvas.height * ratio : canvas.width,
		height: fitHeight ? canvas.height : canvas.width / ratio,
	};
};

export const { stateLayout, stateLayoutDerived } = createLayout({
	backgroundRatio: BACKGROUND_RATIO,
	mainSizesMap: {
		desktop: { width: 1422, height: 800 },
		tablet: { width: 1000, height: 1000 },
		landscape: { width: 1600, height: 900 },
		// narrow, so the reels (with the thin portrait frame, 676 units) fill the screen width
		portrait: { width: 680, height: 1209 },
	},
});
