<script lang="ts" module>
	import { stateBet, stateBetDerived, stateModal, stateUi } from 'state-shared';
</script>

<script lang="ts">
	import OnHotkey from './OnHotkey.svelte';

	const spaceHoldOn = () => {
		// a window or the side menu is open: holding space must not keep playing behind it
		if (stateModal.modal !== null || stateUi.menuOpen) return;
		stateBet.autoSpinsCounter = 0;
		stateBet.isSpaceHold = true;
		stateBetDerived.updateIsTurbo(true, { persistent: true });
	};

	const spaceHoldOff = () => {
		stateBet.isSpaceHold = false;
		stateBetDerived.updateIsTurbo(false, { persistent: true });
	};
</script>

<OnHotkey hotkey="Space" onhold={spaceHoldOn} onholdend={spaceHoldOff} />
