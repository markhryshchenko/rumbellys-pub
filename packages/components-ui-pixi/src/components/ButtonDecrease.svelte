<script lang="ts">
	import type { ButtonProps } from 'components-pixi';
	import { stateBet, stateConfig } from 'state-shared';
	import { stepBetLevel } from 'utils-shared/betLevel';

	import UiButton from './UiButton.svelte';
	import { getContext } from '../context';
	import { UI_BASE_SIZE } from '../constants';

	const props: Partial<Omit<ButtonProps, 'children'>> = $props();
	const context = getContext();
	const sizes = { width: UI_BASE_SIZE, height: UI_BASE_SIZE };
	// Engine: only the bet levels from /wallet/authenticate, stop at the smallest one
	const smallest = $derived(Math.min(...stateConfig.betAmountOptions));
	const disabled = $derived(
		!context.stateXstateDerived.isIdle() || stateBet.betAmount <= smallest,
	);

	const onpress = () => {
		context.eventEmitter.broadcast({ type: 'soundPressStep' });
		stateBet.betAmount = stepBetLevel(stateConfig.betAmountOptions, stateBet.betAmount, -1);
	};
</script>

<UiButton {...props} {sizes} {onpress} {disabled} icon="decrease" />
