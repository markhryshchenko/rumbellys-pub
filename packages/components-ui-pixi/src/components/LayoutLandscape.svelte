<script lang="ts">
	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';

	import type { LayoutUiProps } from '../types';
	import { getContext } from '../context';

	const props: LayoutUiProps = $props();
	const context = getContext();

	// Phone landscape, in the standard 1920 x 1080 space (bottom aligned). Both thumbs hold the
	// phone at the sides, so:
	// - right column (right thumb): the big spin in the middle, bet + above and - below it,
	//   autoplay at the top, turbo at the bottom;
	// - left side (left thumb): the buy bonus flag left of the reels, the menu at the bottom;
	// - balance / win / bet in one row at the bottom, under the reels.
	// Between the reels and the column the scene is free: Rumbelly stands there.
	const H =$derived(context.stateLayoutDerived.mainLayoutStandard().height);

	const COLUMN_X = 1920 - 140;
	const SPIN_SCALE = 1; // 150 (the other buttons: 0.8 -> 96 drawn, 120 to touch)
	const BUTTON_SCALE = 0.8;
	const STEP_Y = 145; // + / - from the spin's centre
	const EDGE_Y = 290; // autoplay / turbo from the spin's centre

	const ROW_Y = 1080 - 125; // balance / win / bet captions
	const LABELS_X = [470, 810, 1150];
	const LABELS_SCALE = 0.8;
	// labels are 340 apart: long amounts shrink to 300 so they never touch
	const VALUE_MAX_WIDTH = 300 / LABELS_SCALE;

	// above the studio name in the bottom left corner
	const MENU = { x: 110, y: 1080 - 230 };
	// The banner hangs right at the reel frame's left post, like on desktop (where its right edge is
	// 350 scene units left of the board centre). Phone landscape: the scene is 1600 x 900 (1 scene
	// unit = 1.2 UI units, both centred) and the board centre is at 800 - 100 (LANDSCAPE_BOARD_SHIFT
	// in the game), so the banner's right edge is at 960 + (700 - 350 - 800) * 1.2 = 420 and its
	// centre 420 - half the banner (UI_BASE_SIZE * 1.75 / 2 * 0.72 = 94.5) = 326.
	const BANNER = { x: 326, top: 290, scale: 0.72 };
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<!-- left -->
	<Container x={BANNER.x} y={BANNER.top} scale={BANNER.scale}>
		{@render props.buttonBuyBonus({ anchor: { x: 0.5, y: 0 } })}
	</Container>

	<Container {...MENU} scale={BUTTON_SCALE}>
		{@render props.buttonMenu({ anchor: 0.5 })}
	</Container>

	<!-- bottom row -->
	<Container x={LABELS_X[0]} y={ROW_Y} scale={LABELS_SCALE}>
		{@render props.amountBalance({ stacked: true, valueMaxWidth: VALUE_MAX_WIDTH })}
	</Container>

	<Container x={LABELS_X[1]} y={ROW_Y} scale={LABELS_SCALE}>
		{@render props.amountWin({ stacked: true, valueMaxWidth: VALUE_MAX_WIDTH })}
	</Container>

	<Container x={LABELS_X[2]} y={ROW_Y} scale={LABELS_SCALE}>
		{@render props.amountBet({ stacked: true, valueMaxWidth: VALUE_MAX_WIDTH })}
	</Container>

	<!-- right column -->
	<Container x={COLUMN_X} y={H * 0.5 - EDGE_Y} scale={BUTTON_SCALE}>
		{@render props.buttonAutoSpin({ anchor: 0.5 })}
	</Container>

	<Container x={COLUMN_X} y={H * 0.5 - STEP_Y} scale={BUTTON_SCALE}>
		{@render props.buttonIncrease({ anchor: 0.5 })}
	</Container>

	<Container x={COLUMN_X} y={H * 0.5} scale={SPIN_SCALE}>
		{@render props.buttonBet({ anchor: 0.5 })}
	</Container>

	<Container x={COLUMN_X} y={H * 0.5 + STEP_Y} scale={BUTTON_SCALE}>
		{@render props.buttonDecrease({ anchor: 0.5 })}
	</Container>

	<Container x={COLUMN_X} y={H * 0.5 + EDGE_Y} scale={BUTTON_SCALE}>
		{@render props.buttonTurbo({ anchor: 0.5 })}
	</Container>
</MainContainer>

{#if stateUi.menuOpen}
	<Rectangle
		eventMode="static"
		cursor="pointer"
		alpha={0.5}
		anchor={0.5}
		backgroundColor={BLACK}
		width={context.stateLayoutDerived.canvasSizes().width}
		height={context.stateLayoutDerived.canvasSizes().height}
		x={context.stateLayoutDerived.canvasSizes().width * 0.5}
		y={context.stateLayoutDerived.canvasSizes().height * 0.5}
		onpointerup={() => (stateUi.menuOpen = false)}
	/>

	<!-- opens upwards from the menu button (the close button takes its place) -->
	<MainContainer standard alignVertical="bottom">
		<Container {...MENU}>
			<Container scale={BUTTON_SCALE} y={-150 * 4}>
				{@render props.buttonPayTable({ anchor: 0.5 })}
			</Container>

			<Container scale={BUTTON_SCALE} y={-150 * 3}>
				{@render props.buttonGameRules({ anchor: 0.5 })}
			</Container>

			<Container scale={BUTTON_SCALE} y={-150 * 2}>
				{@render props.buttonSettings({ anchor: 0.5 })}
			</Container>

			<Container scale={BUTTON_SCALE} y={-150}>
				{@render props.buttonSoundSwitch({ anchor: 0.5 })}
			</Container>

			<Container scale={BUTTON_SCALE}>
				{@render props.buttonMenuClose({ anchor: 0.5 })}
			</Container>
		</Container>
	</MainContainer>
{/if}
