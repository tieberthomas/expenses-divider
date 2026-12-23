import { redirect } from '@sveltejs/kit';
import { addMemberAsCreator } from '$lib/app/members';
import { failError, respondAppError } from '$lib/http/fail';
import { parseRequiredName } from '$lib/http/forms';
import { loadCreatorGroup } from '$lib/http/group-load';
import { requireUser } from '$lib/server/require-user';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, cookies }) => {
	return loadCreatorGroup(locals, params.groupId, cookies);
};

export const actions: Actions = {
	addMember: async ({ request, locals, params }) => {
		const userId = requireUser(locals.userId);
		const parsed = parseRequiredName(await request.formData(), 'name');
		if (!parsed.ok) return failError(parsed.errorKey);
		const added = await addMemberAsCreator(locals.supabase, {
			groupId: params.groupId,
			userId,
			name: parsed.value.name
		});
		if (!added.ok) return respondAppError(added.error);
		redirect(303, `/g/${params.groupId}/settings`);
	}
};
