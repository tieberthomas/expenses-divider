import { redirect } from '@sveltejs/kit';
import { setActingMemberCookie } from '$lib/acting-member-cookie';
import { createPublicGroup } from '$lib/app/create-group';
import { failError } from '$lib/http/fail';
import { parseCreateGroupForm } from '$lib/http/forms';
import { requireUser } from '$lib/server/require-user';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireUser(locals.userId);
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals, cookies }) => {
		const userId = requireUser(locals.userId);
		const parsed = parseCreateGroupForm(await request.formData());
		if (!parsed.ok) return failError(parsed.errorKey);
		const created = await createPublicGroup(locals.supabase, userId, parsed.value);
		if (!created.ok) return failError(created.error);
		setActingMemberCookie(cookies, created.value.id, created.value.creatorMemberId);
		redirect(303, `/g/${created.value.id}`);
	}
};
