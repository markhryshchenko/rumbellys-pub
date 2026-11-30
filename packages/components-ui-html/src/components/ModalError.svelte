<script lang="ts">
	import { Popup } from 'components-shared';
	import { zIndex } from 'constants-shared/zIndex';
	import { stateModal } from 'state-shared';

	import BaseContent from './BaseContent.svelte';
	import { i18nDerived } from '../i18n/i18nDerived';

	// Engine: the player sees a translated message for the RGS error code (also in social mode),
	// never the raw server text, which may hold words that are not allowed on stake.us.
	// Only the code is shown under it, for support.
	const errorCode = (error: unknown) => {
		const value = error as { error?: unknown } | undefined;
		if (typeof value?.error === 'string') return value.error;
		if (error instanceof Error) return error.name;
		return '';
	};

	const message = (code: string) => {
		if (code === 'ERR_IPB') return i18nDerived.insufficientFunds();
		if (code === 'ERR_GLE') return i18nDerived.errorLimit();
		if (code === 'ERR_ACT') return i18nDerived.errorTooManyRequests();
		if (code === 'ERR_VAL') return i18nDerived.errorNotAccepted();
		return i18nDerived.errorGeneral();
	};
</script>

{#if stateModal.modal?.name === 'error'}
	{@const code = errorCode(stateModal.modal?.error)}
	<Popup zIndex={zIndex.modal} persistent onclose={() => (stateModal.modal = null)}>
		<BaseContent maxWidth="100%">
			<span class="error-text">{message(code)}</span>
			{#if code}
				<span class="error-code">{code}</span>
			{/if}
		</BaseContent>
	</Popup>
{/if}

<style lang="scss">
	.error-text {
		max-width: 480px;
		text-align: center;
		white-space: normal;
	}

	.error-code {
		font-size: 0.75rem;
		opacity: 0.6;
	}
</style>
