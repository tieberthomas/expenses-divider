import { loadReadyGroup } from '$lib/http/group-load';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, cookies }) => {
	return loadReadyGroup(locals, params.groupId, cookies);
};
