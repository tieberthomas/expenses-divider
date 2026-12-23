import { createServerClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';
import type { Cookies } from '@sveltejs/kit';
import https from 'node:https';

const httpsAgent = new https.Agent({ keepAlive: true, maxSockets: 8 });

function nodeHttpsFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
	const request = input instanceof Request && init == null ? input : new Request(input, init);
	const url = new URL(request.url);
	return new Promise((resolve, reject) => {
		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => {
			headers[key] = value;
		});
		const req = https.request(
			{
				agent: httpsAgent,
				protocol: url.protocol,
				hostname: url.hostname,
				port: url.port || 443,
				path: `${url.pathname}${url.search}`,
				method: request.method,
				headers,
				servername: url.hostname
			},
			(res) => {
				const chunks: Buffer[] = [];
				res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
				res.on('end', () => {
					const responseHeaders = new Headers();
					for (const [key, value] of Object.entries(res.headers)) {
						if (value === undefined) continue;
						if (Array.isArray(value)) {
							for (const item of value) responseHeaders.append(key, item);
						} else {
							responseHeaders.set(key, value);
						}
					}
					resolve(
						new Response(Buffer.concat(chunks), {
							status: res.statusCode ?? 0,
							statusText: res.statusMessage,
							headers: responseHeaders
						})
					);
				});
			}
		);
		req.on('error', reject);
		const abort = () => {
			req.destroy();
			reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
		};
		if (request.signal.aborted) {
			abort();
			return;
		}
		request.signal.addEventListener('abort', abort, { once: true });
		if (request.method === 'GET' || request.method === 'HEAD') {
			req.end();
			return;
		}
		request.arrayBuffer().then((buf) => {
			if (buf.byteLength) req.write(Buffer.from(buf));
			req.end();
		}, reject);
	});
}

export function createSupabase(cookies: Cookies) {
	const url = env.PUBLIC_SUPABASE_URL;
	const key = env.PUBLIC_SUPABASE_ANON_KEY;
	if (!url || !key) {
		throw new Error('PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY must be set');
	}
	return createServerClient(url, key, {
		global: {
			fetch: nodeHttpsFetch
		},
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (list) => {
				for (const { name, value, options } of list) {
					cookies.set(name, value, { ...options, path: '/' });
				}
			}
		}
	});
}

export async function ensureAnonymousUser(
	supabase: ReturnType<typeof createSupabase>
): Promise<{ id: string } | null> {
	const { data: sessionData } = await supabase.auth.getSession();
	if (sessionData.session?.user) return { id: sessionData.session.user.id };
	const { data, error } = await supabase.auth.signInAnonymously();
	if (error || !data.user) return null;
	return { id: data.user.id };
}
