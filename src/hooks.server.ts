import type { Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { getTextDirection } from '$lib/paraglide/runtime';
import { createSupabase, ensureAnonymousUser } from '$lib/server/supabase';

const paraglideHandle: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) =>
		resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html.replace('%lang%', locale).replace('%dir%', getTextDirection(locale))
			}
		)
	);

const supabaseHandle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabase(event.cookies);
	const user = await ensureAnonymousUser(event.locals.supabase);
	event.locals.userId = user?.id ?? null;
	return resolve(event);
};

export const handle = sequence(paraglideHandle, supabaseHandle);
