<script lang="ts">
	import { UI_FONT_FAMILY } from 'constants-shared/font';
	import { onMount } from 'svelte';

	import { EnablePixiExtension } from 'components-pixi';
	import { EnableHotkey } from 'components-shared';
	import { MainContainer } from 'components-layout';
	import { App, Text, REM } from 'pixi-svelte';
	import { stateMeta, stateModal, stateUrlDerived } from 'state-shared';

	import { UI, UiClock } from 'components-ui-pixi';
	import { GameVersion, Modals } from 'components-ui-html';

	import { getContext } from '../game/context';
	import { BET_MODE_META } from '../game/betModes';
	import EnableSound from './EnableSound.svelte';
	import EnableGameActor from './EnableGameActor.svelte';
	import ResumeBet from './ResumeBet.svelte';
	import ReplayControls from './ReplayControls.svelte';
	import PayTable from './info/PayTable.svelte';
	import GameRules from './info/GameRules.svelte';
	import Sound from './Sound.svelte';
	import Background from './Background.svelte';
	import LoadingScreen from './LoadingScreen.svelte';
	import BoardFrame from './BoardFrame.svelte';
	import Board from './Board.svelte';
	import Anticipations from './Anticipations.svelte';
	import LineWinAmount from './LineWinAmount.svelte';
	import Win from './Win.svelte';
	import FreeSpinIntro from './FreeSpinIntro.svelte';
	import FreeSpinCounter from './FreeSpinCounter.svelte';
	import FreeSpinOutro from './FreeSpinOutro.svelte';
	import BellyMeter from './BellyMeter.svelte';
	import Mascot from './Mascot.svelte';
	import Parrot from './Parrot.svelte';
	import Transition from './Transition.svelte';

	const context = getContext();

	// our bet modes replace the SDK sample ones (boosts, super bonus, remote images)
	stateMeta.betModeMeta = BET_MODE_META;

	// portrait: the buttons take the bottom, so the studio name and the clock go to the top, in one
	// line (top right, like a status bar): "TALUS PLAY  20:05"
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	// The corner texts are in screen pixels. In a small window (Stake popout S 400x225, popout L
	// 800x450) they shrink with the window height, so they do not run into BALANCE on the left and
	// stay small next to the reels; from 700 px high (and in portrait) they keep their full size.
	const CORNER_FULL_HEIGHT = 700;
	const CORNER_MIN_SCALE = 0.55;
	const cornerUnit = $derived(
		portrait
			? REM
			: REM *
					Math.min(
						1,
						Math.max(
							CORNER_MIN_SCALE,
							context.stateLayoutDerived.canvasSizes().height / CORNER_FULL_HEIGHT,
						),
					),
	);
	let clockWidth = $state(0);
	const studioNamePosition = $derived(
		portrait
			? {
					x: context.stateLayoutDerived.canvasSizes().width - REM - clockWidth - REM * 0.8,
					y: REM * 0.6,
					anchor: { x: 1, y: 0 },
				}
			: {
					x: cornerUnit,
					y: context.stateLayoutDerived.canvasSizes().height - cornerUnit * 0.6,
					anchor: { x: 0, y: 1 },
				},
	);

	// bottom right; in portrait right of the studio name
	const clockPosition = $derived(
		portrait
			? { x: context.stateLayoutDerived.canvasSizes().width - REM, y: REM * 0.6, anchor: { x: 1, y: 0 } }
			: {
					x: context.stateLayoutDerived.canvasSizes().width - cornerUnit,
					y: context.stateLayoutDerived.canvasSizes().height - cornerUnit * 0.6,
					anchor: { x: 1, y: 1 },
				},
	);

	// the studio name and the clock share one look
	const cornerTextProps = $derived({
		alpha: 0.75,
		style: {
			fontFamily: UI_FONT_FAMILY,
			fontSize: cornerUnit * 0.85,
			fontWeight: '300',
			letterSpacing: cornerUnit * 0.1,
			fill: 0xffffff,
		},
	} as const);

	onMount(() => (context.stateLayout.showLoadingScreen = true));

	context.eventEmitter.subscribeOnMount({
		buyBonusConfirm: () => {
			stateModal.modal = { name: 'buyBonusConfirm' };
		},
	});
</script>

<App>
	<EnableSound />
	<EnableHotkey />
	<EnableGameActor />
	<EnablePixiExtension />

	<Background />

	{#if context.stateLayout.showLoadingScreen}
		<LoadingScreen onloaded={() => (context.stateLayout.showLoadingScreen = false)} />
	{:else}
		<ResumeBet />
		<!--
			The reason why <Sound /> is rendered after clicking the loading screen:
			"Autoplay with sound is allowed if: The user has interacted with the domain (click, tap, etc.)."
			Ref: https://developer.chrome.com/blog/autoplay
		-->
		<Sound />

		<MainContainer>
			<BoardFrame />
		</MainContainer>

		<MainContainer>
			<Mascot />
			<Board />
			<LineWinAmount />
			<Anticipations />
			<BellyMeter />
		</MainContainer>

		<Parrot />

		<UI>
			<!-- the game title is the sign over the reel frame (BoardFrame) -->
			{#snippet gameName()}{/snippet}
			{#snippet logo()}{/snippet}
		</UI>

		<!-- studio name: bottom left (like "PRAGMATIC PLAY"); in portrait one line with the clock at the top -->
		<Text {...studioNamePosition} {...cornerTextProps} text="TALUS PLAY" />
		<UiClock
			{...clockPosition}
			{...cornerTextProps}
			onresize={(sizes: { width: number }) => (clockWidth = sizes.width)}
		/>
		<Win />
		<FreeSpinIntro />
		{#if ['desktop', 'landscape'].includes(context.stateLayoutDerived.layoutType())}
			<FreeSpinCounter />
		{/if}
		<FreeSpinOutro />
		<Transition />
	{/if}
</App>

<Modals>
	{#snippet version()}
		<GameVersion version="1.0.0" />
	{/snippet}
	{#snippet payTable()}
		<PayTable />
	{/snippet}
	{#snippet gameRules()}
		<GameRules />
	{/snippet}
</Modals>

{#if stateUrlDerived.replay() && !context.stateLayout.showLoadingScreen}
	<ReplayControls />
{/if}
