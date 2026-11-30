<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicInOut, cubicOut } from 'svelte/easing';

	import { Button, type ButtonProps } from 'components-pixi';
	import { OnHotkey } from 'components-shared';
	import { stateBetDerived, stateModal, stateUi } from 'state-shared';
	import { waitForTimeout } from 'utils-shared/wait';

	import UiRound from './UiRound.svelte';
	import UiIcon from './UiIcon.svelte';
	import ButtonBetProvider from './ButtonBetProvider.svelte';
	import { UI_BASE_SIZE, UI_COLORS } from '../constants';
	import { getContext } from '../context';

	const props: Partial<Omit<ButtonProps, 'children'>> = $props();
	const context = getContext();
	// Engine: with too little balance the button looks disabled but still answers a press: the bet
	// is stopped before /play and the player sees why (checkBalanceForBet, createPrimaryMachines)
	const lowBalance = $derived(!stateBetDerived.isBetCostAvailable());
	// Engine: the space bar does nothing while a window (bet menu, autoplay, buy confirm, rules) or
	// the side menu is open, so it never starts a round behind them
	const hotkeyDisabled = $derived(stateModal.modal !== null || stateUi.menuOpen);
	const sizes = { width: UI_BASE_SIZE, height: UI_BASE_SIZE };

	// Idle hint: 3 s after the game becomes idle the arrows make one turn in 2 s,
	// then snap back. Repeats while the player waits.
	const IDLE_DELAY = 3000;
	const TURN_DURATION = 2000;
	const SNAP_DURATION = 250;
	const FULL_TURN = Math.PI * 2;

	const rotation = new Tween(0);

	$effect(() => {
		if (!context.stateXstateDerived.isIdle()) {
			rotation.set(0, { duration: 0 });
			return;
		}

		let alive = true;
		(async () => {
			while (alive) {
				await waitForTimeout(IDLE_DELAY);
				if (!alive) return;
				await rotation.set(FULL_TURN, { duration: TURN_DURATION, easing: cubicInOut });
				if (!alive) return;
				await rotation.set(0, { duration: SNAP_DURATION, easing: cubicOut });
			}
		})();
		return () => (alive = false);
	});
</script>

<ButtonBetProvider>
	{#snippet children({ key, onpress })}
		{@const stop = key === 'stop_default' || key === 'stop_disabled'}
		<OnHotkey hotkey="Space" disabled={hotkeyDisabled} {onpress} />
		<Button {...props} {sizes} {onpress}>
			{#snippet children({ center, hovered, pressed })}
				<UiRound
					{...center}
					diameter={sizes.width}
					fillAlpha={UI_COLORS.spinFillAlpha}
					{hovered}
					{pressed}
					disabled={(lowBalance && !stop) || key === 'spin_disabled' || key === 'stop_disabled'}
				>
					<UiIcon
						name={stop ? 'stop' : 'spin'}
						size={sizes.width * (stop ? 0.42 : 0.66)}
						rotation={stop ? 0 : rotation.current}
					/>
				</UiRound>
			{/snippet}
		</Button>
	{/snippet}
</ButtonBetProvider>
