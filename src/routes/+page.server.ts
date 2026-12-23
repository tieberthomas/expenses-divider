import { listHomeGroups } from '$lib/app/home';
import { requireUser } from '$lib/server/require-user';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireUser(locals.userId);
	const groups = await listHomeGroups(locals.supabase);
	return { groups };
};
