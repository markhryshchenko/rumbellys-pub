<script lang="ts">
	import { OnMount } from 'components-shared';
	import { SECOND } from 'constants-shared/time';

	import { getContext } from '../game/context';
	import Anticipation from './Anticipation.svelte';

	const context = getContext();
	const hasAnticipation = $derived(
		context.stateGame.board.some((reel) => reel.reelState.anticipating),
	);

	// the music goes silent while the reels wait for the 3rd barrel and comes back from the same place
	// (a fade keeps the position, a stop would restart the track). Both tracks: only the playing one is
	// heard, and the paused one must not be left at volume 0.
	const MUSIC = ['bgm_main', 'bgm_freespin'] as const;
	const MUSIC_OUT = 0.5 * SECOND;
	const MUSIC_IN = SECOND;

	const fadeMusic = (from: number, to: number, duration: number) =>
		MUSIC.forEach((name) =>
			context.eventEmitter.broadcast({ type: 'soundFade', name, from, to, duration }),
		);
</script>

{#if hasAnticipation}
	<OnMount
		onmount={() => {
			fadeMusic(1, 0, MUSIC_OUT);
			context.eventEmitter.broadcast({ type: 'soundLoop', name: 'sfx_anticipation' });
			context.eventEmitter.broadcast({
				type: 'soundFade',
				name: 'sfx_anticipation',
				from: 0,
				to: 1,
				duration: SECOND,
			});

			return () => {
				context.eventEmitter.broadcast({ type: 'soundStop', name: 'sfx_anticipation' });
				fadeMusic(0, 1, MUSIC_IN);
			};
		}}
	/>
{/if}

{#each context.stateGame.board as reel}
	{#if reel.reelState.anticipating}
		<Anticipation {reel} oncomplete={() => (reel.reelState.anticipating = false)} />
	{/if}
{/each}
