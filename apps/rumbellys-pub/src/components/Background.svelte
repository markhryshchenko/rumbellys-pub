<script lang="ts">
	import { Container, Rectangle, Sprite } from 'pixi-svelte';

	import LanternGlow from './LanternGlow.svelte';
	import { getContext } from '../game/context';
	import { backgroundCover } from '../game/stateLayout';

	const context = getContext();

	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');

	// cover the whole canvas, keep the image ratio, crop what does not fit (Rumbelly's feet use
	// the same rect to find the floor)
	const cover = $derived(backgroundCover(context.stateLayoutDerived.canvasSizes(), portrait));
</script>

<Rectangle {...context.stateLayoutDerived.canvasSizes()} backgroundColor={0x000000} zIndex={-3} />

<Container zIndex={-2}>
	<Sprite key={portrait ? 'backgroundPortrait' : 'backgroundLandscape'} anchor={0.5} {...cover} />
	<LanternGlow {cover} {portrait} />
</Container>
