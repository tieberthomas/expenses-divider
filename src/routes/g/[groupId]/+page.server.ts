import { redirect } from '@sveltejs/kit';
import { setActingMemberCookie } from '$lib/acting-member-cookie';
import { claimMember, joinAsNewMember } from '$lib/app/identity';
import { failError } from '$lib/http/fail';
import { parseMemberId, parseRequiredName } from '$lib/http/forms';
import { loadOpenedGroup } from '$lib/http/group-load';
import { requireUser } from '$lib/server/require-user';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, cookies }) => {
	return loadOpenedGroup(locals, params.groupId, cookies);
};

export const actions: Actions = {
	claim: async ({ request, locals, params, cookies }) => {
		const userId = requireUser(locals.userId);
		const parsed = parseMemberId(await request.formData());
		if (!parsed.ok) return failError(parsed.errorKey);
		const claimed = await claimMember(locals.supabase, {
			groupId: params.groupId,
			userId,
			memberId: parsed.value.memberId
		});
		if (!claimed.ok) return failError(claimed.error);
		setActingMemberCookie(cookies, params.groupId, claimed.value.memberId);
		redirect(303, `/g/${params.groupId}`);
	},
	join: async ({ request, locals, params, cookies }) => {
		const userId = requireUser(locals.userId);
		const parsed = parseRequiredName(await request.formData(), 'newName');
		if (!parsed.ok) return failError(parsed.errorKey);
		const joined = await joinAsNewMember(locals.supabase, {
			groupId: params.groupId,
			userId,
			name: parsed.value.name
		});
		if (!joined.ok) return failError(joined.error);
		setActingMemberCookie(cookies, params.groupId, joined.value.memberId);
		redirect(303, `/g/${params.groupId}`);
	}
};
