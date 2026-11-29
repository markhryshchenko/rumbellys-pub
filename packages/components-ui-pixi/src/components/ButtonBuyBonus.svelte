<script lang="ts">
	import { CanvasTextMetrics, TextStyle } from 'pixi.js';
	import { UI_FONT_FAMILY } from 'constants-shared/font';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { getContextLayout } from 'utils-layout';
	import { stateModal, stateBet, stateBetDerived, stateMetaDerived, stateUi } from 'state-shared';
	import { numberToCurrencyString } from 'utils-shared/amount';

	import UiRound from './UiRound.svelte';
	import { UI_BASE_FONT_SIZE, UI_BASE_SIZE, UI_COLORS } from '../constants';
	import { getContext } from '../context';
	import { i18nDerived } from '../i18n/i18nDerived';

	const props: Partial<Omit<ButtonProps, 'children'>> = $props();
	const { stateXstateDerived, eventEmitter } = getContext();
	const { stateLayoutDerived } = getContextLayout();

	// a cloth banner (Pragmatic-style): left of the reels on desktop, smaller in the phone layouts
	// (they scale it); a round button only on the almost square tablet layout.
	// The banner art ("buyBonusBanner" in the game's assets) is blank, the text is drawn here.
	const banner = $derived(stateLayoutDerived.layoutType() !== 'tablet');
	const BANNER_ASPECT = 495 / 640; // banner.webp
	const BANNER = { width: UI_BASE_SIZE * 1.75, height: (UI_BASE_SIZE * 1.75) / BANNER_ASPECT };
	const sizes = $derived(banner ? BANNER : { width: UI_BASE_SIZE, height: UI_BASE_SIZE });

	const disabled = $derived(!stateXstateDerived.isIdle());
	const active = $derived(stateBetDerived.activeBetMode()?.type === 'activate');
	const buyMode = $derived(stateMetaDerived.betModeMetaList().find((mode) => mode.type === 'buy'));
	const price = $derived(
		buyMode ? numberToCurrencyString(stateBet.betAmount * buyMode.costMultiplier) : '',
	);

	// one bought feature: go straight to the confirmation (Engine: modes > 2x cost must be confirmed)
	const openModal = () => (stateModal.modal = { name: 'buyBonusConfirm' });
	const disableActiveBetMode = () => (stateBet.activeBetModeKey = 'BASE');
	const onpress = () => {
		eventEmitter.broadcast({ type: 'soundPressGeneral' });

		if (active) {
			disableActiveBetMode();
		} else {
			openModal();
		}
	};

	const getState = (value: {
		active: boolean;
		disabled: boolean;
		hovered: boolean;
		pressed: boolean;
	}) => {
		if (value.disabled) return 'disabled' as const;
		if (value.pressed) return 'pressed' as const;
		if (value.hovered) return 'hovered' as const;
		if (value.active) return 'active' as const;
		return 'default' as const;
	};

	// The red cloth is only the middle of banner.webp (about 0.2..0.8 of its width),
	// text keeps a margin inside it. Phones show the banner smaller, so the text takes more of
	// the cloth and starts bigger: it must stay readable (~11 px and more on a phone).
	const compact = $derived(stateLayoutDerived.layoutType() !== 'desktop');
	const clothTextWidth = $derived(BANNER.width * (compact ? 0.54 : 0.42));
	const fontScale = $derived(compact ? 1.2 : 1);
	const CAPTION_MAX_LINES = 2;

	// caption: semibold; price (digits): bold
	const textStyle = (size: number, fill: number, fontWeight: '600' | '800') => ({
		align: 'center' as const,
		wordWrap: true,
		wordWrapWidth: clothTextWidth,
		fontFamily: UI_FONT_FAMILY,
		fontWeight,
		fontSize: size,
		lineHeight: size * 1.05,
		fill,
		dropShadow: { color: 0x000000, alpha: 0.6, blur: 2, distance: 2, angle: Math.PI / 2 },
	});

	// long translations ("ACHETER LE BONUS") and big prices get a smaller font until they fit the cloth
	const fitStyle = (
		text: string,
		size: number,
		fill: number,
		fontWeight: '600' | '800',
		maxLines: number,
	) => {
		let style = textStyle(size, fill, fontWeight);
		for (let step = 0; step < 12; step++) {
			const metrics = CanvasTextMetrics.measureText(text, new TextStyle(style));
			if (metrics.maxLineWidth <= clothTextWidth && metrics.lines.length <= maxLines) break;
			style = textStyle(style.fontSize * 0.92, fill, fontWeight);
		}
		return style;
	};
</script>

{#if !(banner && stateUi.freeSpinCounterShow)}
	<Button {...props} {sizes} {disabled} {onpress}>
		{#snippet children({ center, hovered, pressed })}
			{@const state = getState({
				active,
				disabled,
				hovered,
				pressed,
			})}
			{@const label = state === 'active' ? i18nDerived.disable() : i18nDerived.buyBonus()}

			{#if banner}
				<!-- hover: grows a little; pressed: shrinks; bonus mode on: darker cloth -->
				<Container
					x={center.x}
					alpha={disabled ? 0.5 : 1}
					scale={pressed ? 0.97 : hovered ? 1.03 : 1}
				>
					<Sprite
						key="buyBonusBanner"
						anchor={{ x: 0.5, y: 0 }}
						width={BANNER.width}
						height={BANNER.height}
						tint={active ? 0x777777 : 0xffffff}
					/>
					<!-- caption: up to 2 lines ("BUY / BONUS") in the upper part of the cloth -->
					<Text
						y={BANNER.height * 0.37}
						anchor={0.5}
						text={label}
						style={fitStyle(
							label,
							(UI_BASE_FONT_SIZE * 0.9 - 2) * fontScale,
							UI_COLORS.icon,
							'600',
							CAPTION_MAX_LINES,
						)}
					/>
					<Text
						y={BANNER.height * 0.6}
						anchor={0.5}
						text={price}
						style={fitStyle(
							price,
							UI_BASE_FONT_SIZE * 0.8 * fontScale,
							UI_COLORS.accent,
							'800',
							1,
						)}
					/>
				</Container>
			{:else}
				<!-- buys the free spins ("Rumbelly's Rounds"); text comes from i18n, so social mode says "GET" -->
				<UiRound
					{...center}
					diameter={sizes.width * 0.9}
					{hovered}
					{pressed}
					active
					{disabled}
					fillColor={active ? UI_COLORS.fill : UI_COLORS.bonusFill}
					fillAlpha={0.92}
				>
					<Text
						anchor={0.5}
						text={label}
						style={{
							align: 'center',
							wordWrap: true,
							wordWrapWidth: sizes.width * 0.7,
							fontFamily: UI_FONT_FAMILY,
							fontWeight: '600',
							fontSize: UI_BASE_FONT_SIZE * 0.62 - 2,
							lineHeight: UI_BASE_FONT_SIZE * 0.66,
							fill: UI_COLORS.icon,
						}}
					/>
				</UiRound>
			{/if}
		{/snippet}
	</Button>
{/if}
