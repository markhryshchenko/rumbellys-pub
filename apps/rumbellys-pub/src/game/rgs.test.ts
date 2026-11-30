import { describe, expect, it } from 'vitest';

// rgs-fetcher is not a direct dependency of the app, so it is imported by path
import { rgsEndpoint } from '../../../../packages/rgs-fetcher/src/rgsFetcher';

// Engine review: rgs_url may come as a bare host; the scheme is added only when it is missing
describe('rgsEndpoint', () => {
	it('adds https:// to a bare host', () => {
		expect(rgsEndpoint('rgs.engine.io', '/wallet/play')).toBe('https://rgs.engine.io/wallet/play');
	});

	it('keeps a scheme that is already there', () => {
		expect(rgsEndpoint('https://rgs.engine.io', '/wallet/play')).toBe(
			'https://rgs.engine.io/wallet/play',
		);
		expect(rgsEndpoint('HTTPS://rgs.engine.io', '/wallet/play')).toBe(
			'HTTPS://rgs.engine.io/wallet/play',
		);
		expect(rgsEndpoint('http://localhost:8080', '/wallet/play')).toBe(
			'http://localhost:8080/wallet/play',
		);
	});

	it('drops a trailing slash and spaces', () => {
		expect(rgsEndpoint(' rgs.engine.io/ ', '/bet/replay/g/1/BASE/5')).toBe(
			'https://rgs.engine.io/bet/replay/g/1/BASE/5',
		);
	});
});
