<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	import { requestAuthenticate, requestReplay } from 'rgs-requests';
	import {
		stateUrlDerived,
		stateBet,
		stateConfig,
		stateModal,
		stateUi,
		stateReplay,
	} from 'state-shared';
	import { API_AMOUNT_MULTIPLIER, MOST_USED_BET_INDEXES } from 'constants-shared/bet';
	import { pickDefaultBet } from 'utils-shared/betLevel';

	type Props = { children: Snippet };

	const props: Props = $props();

	let authenticated = $state(false);
	// Engine: a wrong rgs_url or session must stop the game with a clear error, not load it with
	// sample bet levels and no balance. Text is English: translations load after this step.
	let connectionError = $state<null | string>(null);

	const errorCode = (error: unknown) => {
		const value = error as { error?: unknown; message?: unknown } | undefined;
		if (typeof value?.error === 'string') return value.error;
		if (error instanceof Error) return error.message;
		return '';
	};

	const authenticate = async () => {
		try {
			const authenticateData = await requestAuthenticate({
				rgsUrl: stateUrlDerived.rgsUrl(),
				sessionID: stateUrlDerived.sessionID(),
				language: stateUrlDerived.lang(),
			});

			// error
			if (authenticateData?.error) throw authenticateData;

			// balance
			if (authenticateData?.balance) {
				// Example of authenticateData.balance
				// {
				// 		"amount": 10000000000000000,
				// 		"currency": "USD"
				// },
				stateBet.currency = authenticateData.balance.currency;
				stateBet.balanceAmount = authenticateData.balance.amount / API_AMOUNT_MULTIPLIER;
			}

			// config
			if (authenticateData?.config) {
				// Example of authenticateData.config
				// {
				// 	"gameID": "37_test-lines",
				// 	"minBet": 100000,
				// 	"maxBet": 1000000000,
				// 	"stepBet": 10000,
				// 	"defaultBetLevel": 1000000,
				// 	"betLevels": [100000, 200000, ..., 1000000000],
				// 	"betModes": {},
				// 	"jurisdiction": {
				// 			"socialCasino": false,
				// 			"disabledFullscreen": false,
				// 			"disabledTurbo": false,
				// 			"disabledSuperTurbo": false,
				// 			"disabledAutoplay": false,
				// 			"disabledSlamstop": false,
				// 			"disabledSpacebar": false,
				// 			"disabledBuyFeature": false,
				// 			"displayNetPosition": false,
				// 			"displayRTP": false,
				// 			"displaySessionTimer": false,
				// 			"minimumRoundDuration": 0
				// 	}
				// }
				stateConfig.jurisdiction = authenticateData?.config?.jurisdiction;
				stateConfig.betAmountOptions = (authenticateData.config?.betLevels || []).map(
					(level) => level / API_AMOUNT_MULTIPLIER,
				);
				stateConfig.betMenuOptions = stateConfig.betAmountOptions.filter((_, index) =>
					MOST_USED_BET_INDEXES.includes(index),
				);
				// every mode has its own largest bet: { mode: 'BONUS', costMultiplier: 70, maxBet }
				const gameModes = (authenticateData.config as { gameModes?: unknown }).gameModes;
				stateConfig.modeMaxBet = Object.fromEntries(
					(Array.isArray(gameModes) ? gameModes : [])
						.filter((gameMode) => gameMode?.mode && gameMode?.maxBet > 0)
						.map((gameMode) => [
							String(gameMode.mode).toUpperCase(),
							gameMode.maxBet / API_AMOUNT_MULTIPLIER,
						]),
				);
				// default bet from the RGS; an active round below sets its own bet
				const defaultBet =
					pickDefaultBet(
						authenticateData.config?.betLevels || [],
						authenticateData.config?.defaultBetLevel,
					) / API_AMOUNT_MULTIPLIER;
				if (defaultBet > 0) {
					stateBet.betAmount = defaultBet;
					stateBet.wageredBetAmount = defaultBet;
				}
			}

			// round
			if (authenticateData?.round) {
				// Example of authenticateData.round 
				// {
				// 	"betID": 62277967,
				// 	"amount": 1000000,
				// 	"payout": 33400000,
				// 	"payoutMultiplier": 33.4,
				// 	"active": true,
				// 	"state": [...],
				// 	"mode": "BONUS",
				// 	"event": null
				// }

				if(authenticateData.round?.state) {
					// @ts-ignore
					stateBet.betToResume =  authenticateData.round;
				}

				if(authenticateData.round?.amount) {
					const betAmountValue =
						authenticateData.round.amount > 0
							? authenticateData.round.amount / API_AMOUNT_MULTIPLIER
							: 0;
					stateBet.betAmount = betAmountValue;
					stateBet.wageredBetAmount = betAmountValue;
				}

				if (authenticateData.round?.mode) {
					stateBet.activeBetModeKey = authenticateData.round.mode;
				};
			}
		} catch (error) {
			console.error(error);
			connectionError = errorCode(error);
		}
	};

	// Bet replay: no session, no wallet calls. currency / amount / lang are optional and may be invalid.
	const handleReplay = async () => {
		stateBet.betAmount = (stateUrlDerived.amount() / API_AMOUNT_MULTIPLIER) || 0;
		stateBet.wageredBetAmount = (stateUrlDerived.amount() / API_AMOUNT_MULTIPLIER) || 0;
		stateBet.activeBetModeKey = stateUrlDerived.mode();
		if (isKnownCurrency(stateUrlDerived.currency())) stateBet.currency = stateUrlDerived.currency();

		try {
			// unknown game/version/mode/event returns a plain 404 with no JSON body, so .json() throws
			const data = (await requestReplay({
				rgsUrl: stateUrlDerived.rgsUrl(),
				game: stateUrlDerived.game(),
				mode: stateUrlDerived.mode(),
				version: stateUrlDerived.version(),
				event: stateUrlDerived.event(),
			})) as { payoutMultiplier?: number; costMultiplier?: number; state?: unknown[] } | undefined;

			if (!data?.state?.length) throw { error: 'ERR_REPLAY', message: 'Replay data is empty' };

			stateReplay.round = { ...data, event: '0', active: true, mode: stateUrlDerived.mode() };
			stateReplay.costMultiplier = data.costMultiplier ?? 1;
			stateReplay.payoutMultiplier = data.payoutMultiplier ?? 0;
			stateReplay.status = 'ready';
		} catch (error) {
			console.error(error);
			stateReplay.status = 'error';
			stateModal.modal = { name: 'error', error };
		}
	};

	// Engine currency codes are 3 to 5 letters and not all ISO 4217 (USDT); the formatter knows the
	// Engine table and shows other codes after the number
	const isKnownCurrency = (code: string) => /^[A-Z]{3,5}$/.test(code);

	onMount(async () => {
		if(stateUrlDerived.replay()) {
			stateUi.config.mode = 'replay';
			await handleReplay();
		} else {
			stateUi.config.mode = 'default';
			await authenticate();
		};

		authenticated = true;
	});
</script>

{#if connectionError !== null}
	<div class="connection-error" role="alert">
		<p class="title">Unable to connect to the game server.</p>
		<p>Please check your connection and reload the game.</p>
		{#if connectionError}
			<p class="code">{connectionError}</p>
		{/if}
		<button type="button" onclick={() => window.location.reload()}>RELOAD</button>
	</div>
{:else if authenticated}
	{@render props.children()}
{/if}

<style>
	.connection-error {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 1rem;
		box-sizing: border-box;
		background: #140c08;
		color: #fff4dc;
		font-family: 'Trebuchet MS', 'Segoe UI', Arial, sans-serif;
		font-size: clamp(0.75rem, 3vw, 1rem);
		text-align: center;
	}

	p {
		margin: 0;
	}

	.title {
		font-weight: 700;
		font-size: 1.25em;
	}

	.code {
		opacity: 0.6;
		font-size: 0.85em;
	}

	button {
		margin-top: 0.75rem;
		padding: 0.5rem 1.5rem;
		border: 3px solid #1a0f08;
		border-radius: 0.6rem;
		background: #f2b632;
		color: #1a0f08;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
</style>
