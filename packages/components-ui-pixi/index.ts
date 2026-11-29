import UI from './src/components/UI.svelte';
import UiGameName from './src/components/UiGameName.svelte';
import UiClock from './src/components/UiClock.svelte';

import messagesMap from './src/i18n/messagesMap';
import { i18nDerived } from './src/i18n/i18nDerived';

export * from './src/types';
// the game keeps its scene clear of the portrait buttons (Rumbelly's feet)
export { PORTRAIT_UI } from './src/constants';

export { messagesMap, i18nDerived, UI, UiGameName, UiClock };
