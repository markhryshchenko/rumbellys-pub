import type { paths } from './schema';
import { fetcher } from 'utils-fetcher';

// Engine passes rgs_url as a bare host ("rgs.engine.io"); add https:// only when no scheme is given,
// and drop a trailing slash, so both "host" and "https://host/" work.
export const rgsEndpoint = (rgsUrl: string, url: string) => {
	const host = rgsUrl.trim().replace(/\/+$/, '');
	return `${/^https?:\/\//i.test(host) ? host : `https://${host}`}${url}`;
};

// Not every RGS path has a GET operation, so the response type is resolved conditionally.
type GetJsonResponse<T extends keyof paths> = paths[T] extends {
	get: { responses: { 200: { content: { 'application/json': infer R } } } };
}
	? R
	: never;

export const rgsFetcher = {
	post: async function post<
		T extends keyof paths,
		TResponse = paths[T]['post']['responses'][200]['content']['application/json'],
	>(options: {
		url: T;
		rgsUrl: string;
		variables?: paths[T]['post']['requestBody']['content']['application/json'];
	}): Promise<TResponse> {
		const response = await fetcher({
			method: 'POST',
			variables: options.variables,
			endpoint: rgsEndpoint(options.rgsUrl, options.url),
		});

		if (response.status !== 200) console.error('error', response);
		const data = await response.json();
		return data as TResponse;
	},
	get: async function get<
		T extends keyof paths,
		TResponse = GetJsonResponse<T>,
	>(options: { url: T; rgsUrl: string }): Promise<TResponse> {
		const response = await fetcher({
			method: 'GET',
			endpoint: rgsEndpoint(options.rgsUrl, options.url),
		});

		if (response.status !== 200) console.error('error', response);
		const data = await response.json();
		return data as TResponse;
	},
};
