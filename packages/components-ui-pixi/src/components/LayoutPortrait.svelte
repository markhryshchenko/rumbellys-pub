<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';

	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { FadeContainer } from 'components-pixi';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { waitForResolve } from 'utils-shared/wait';

	import LabelFreeSpinCounter from './LabelFreeSpinCounter.svelte';
	import ButtonDrawer from './ButtonDrawer.svelte';
	import type { LayoutUiProps } from '../types';
	import { getContext } from '../context';
	import { PORTRAIT_UI as P } from '../constants';

	const props: LayoutUiProps = $props();
	const context = getContext();

	// Three rows at the bottom, see PORTRAIT_UI. Coordinates: 1080 x 1920, bottom aligned.
	const W = $derived(context.stateLayoutDerived.mainLayoutStandard().width);
	const H = $derived(context.stateLayoutDerived.mainLayoutStandard().height);

	// The bottom line (balance | win | bet) spans the whole screen width, with side margins: on a
	// short screen the UI is scaled by the height and is narrower than the screen.
	const lineWidth = $derived(
		context.stateLayoutDerived.canvasSizes().width / context.stateLayoutDerived.mainLayoutStandard().scale,
	);
	const lineLeft = $derived(W * 0.5 - lineWidth * 0.5 + P.infoX);
	const lineRight = $derived(W * 0.5 + lineWidth * 0.5 - P.infoX);
	// long amounts shrink: three amounts share the line (a third of it each, minus the captions)
	const INFO_VALUE_MAX_WIDTH = 210;

	// free spins: rows 1 and 2 slide down out of the screen (the spins are automatic), the bottom
	// line stays (balance + free spins left); the drawer button brings them back
	const DRAWER_Y = {
		unfold: 0,
		fold: 600,
	};
	const drawerTween = new Tween(stateUi.drawerFold ? DRAWER_Y.fold : DRAWER_Y.unfold, {
		easing: cubicInOut,
	});

	const DRAWER_BUTTON_Y = {
		unfold: 0,
		fold: 50,
	};
	const drawerButtonTween = new Tween(
		stateUi.drawerFold ? DRAWER_BUTTON_Y.fold : DRAWER_BUTTON_Y.unfold,
		{
			easing: cubicInOut,
		},
	);

	let drawerButtonFadeComplete = $state(() => {});

	context.eventEmitter.subscribeOnMount({
		drawerButtonShow: async () => {
			if (!stateUi.drawerButtonShow) {
				stateUi.drawerButtonShow = true;
				await waitForResolve((resolve) => (drawerButtonFadeComplete = resolve));
			}
		},
		drawerButtonHide: async () => {
			if (stateUi.drawerButtonShow) {
				stateUi.drawerButtonShow = false;
				await waitForResolve((resolve) => (drawerButtonFadeComplete = resolve));
			}
		},
		drawerUnfold: async () => {
			if (stateUi.drawerFold) {
				drawerButtonTween.set(DRAWER_BUTTON_Y.unfold);
				await drawerTween.set(DRAWER_Y.unfold);
			}
		},
		drawerFold: async () => {
			if (!stateUi.drawerFold) {
				drawerButtonTween.set(DRAWER_BUTTON_Y.fold);
				await drawerTween.set(DRAWER_Y.fold);
			}
		},
	});
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<!-- drawer: rows 1 and 2 -->
	<Container y={drawerTween.current}>
		<!-- row 1: - SPIN + -->
		<Container x={W * 0.5 - P.stepX} y={H - P.spinY} scale={P.stepScale}>
			{@render props.buttonDecrease({ anchor: 0.5 })}
		</Container>

		<Container x={W * 0.5} y={H - P.spinY} scale={P.spinScale}>
			{@render props.buttonBet({ anchor: 0.5 })}
		</Container>

		<Container x={W * 0.5 + P.stepX} y={H - P.spinY} scale={P.stepScale}>
			{@render props.buttonIncrease({ anchor: 0.5 })}
		</Container>

		<!-- row 2: buy bonus flag | autoplay | turbo | menu -->
		<Container x={P.banner.x} y={H - P.banner.top} scale={P.banner.scale}>
			{@render props.buttonBuyBonus({ anchor: { x: 0.5, y: 0 } })}
		</Container>

		<Container x={W * 0.5 - P.buttonsX} y={H - P.buttonsY} scale={P.buttonsScale}>
			{@render props.buttonAutoSpin({ anchor: 0.5 })}
		</Container>

		<Container x={W * 0.5 + P.buttonsX} y={H - P.buttonsY} scale={P.buttonsScale}>
			{@render props.buttonTurbo({ anchor: 0.5 })}
		</Container>

		<Container x={P.menuX} y={H - P.buttonsY} scale={P.buttonsScale}>
			{@render props.buttonMenu({ anchor: 0.5 })}
		</Container>
	</Container>

	<!-- row 3: one line at the very bottom, screen wide: balance | win | bet -->
	<Container x={lineLeft} y={H - P.infoY}>
		{@render props.amountBalance({ inline: 'left', valueMaxWidth: INFO_VALUE_MAX_WIDTH })}
	</Container>

	<Container x={W * 0.5} y={H - P.infoY}>
		{@render props.amountWin({ inline: 'center', valueMaxWidth: INFO_VALUE_MAX_WIDTH })}
	</Container>

	<Container x={lineRight} y={H - P.infoY}>
		{#if stateUi.freeSpinCounterShow}
			<LabelFreeSpinCounter inline="right" />
		{:else}
			{@render props.amountBet({ inline: 'right', valueMaxWidth: INFO_VALUE_MAX_WIDTH })}
		{/if}
	</Container>

	<!-- drawer button (free spins): in the middle of row 2 -->
	<FadeContainer
		persistent
		show={stateUi.drawerButtonShow}
		oncomplete={drawerButtonFadeComplete}
		y={drawerButtonTween.current}
	>
		<Container x={W * 0.5} y={H - P.buttonsY}>
			<ButtonDrawer disabled={!stateUi.drawerButtonShow} anchor={0.5} />
		</Container>
	</FadeContainer>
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
		<Container x={P.menuX} y={H - P.buttonsY}>
			<Container scale={P.buttonsScale} y={-175 * 4}>
				{@render props.buttonPayTable({ anchor: 0.5 })}
			</Container>

			<Container scale={P.buttonsScale} y={-175 * 3}>
				{@render props.buttonGameRules({ anchor: 0.5 })}
			</Container>

			<Container scale={P.buttonsScale} y={-175 * 2}>
				{@render props.buttonSettings({ anchor: 0.5 })}
			</Container>

			<Container scale={P.buttonsScale} y={-175}>
				{@render props.buttonSoundSwitch({ anchor: 0.5 })}
			</Container>

			<Container scale={P.buttonsScale}>
				{@render props.buttonMenuClose({ anchor: 0.5 })}
			</Container>
		</Container>
	</MainContainer>
{/if}
