import { error, redirect } from '@sveltejs/kit';
import type { Cookies } from '@sveltejs/kit';
import { setActingMemberCookie } from '$lib/acting-member-cookie';
import { openGroup, requireCreatorGroup, requireReadyGroup } from '$lib/app/open-group';
import { requireUser } from '$lib/server/require-user';

export async function loadOpenedGroup(locals: App.Locals, groupId: string, cookies: Cookies) {
	const userId = requireUser(locals.userId);
	const loaded = await openGroup(locals.supabase, groupId, userId);
	if (!loaded) error(404, 'not_found');
	if (loaded.actingMemberId) {
		setActingMemberCookie(cookies, groupId, loaded.actingMemberId);
	}
	return loaded.page;
}

export async function loadReadyGroup(locals: App.Locals, groupId: string, cookies: Cookies) {
	const userId = requireUser(locals.userId);
	const result = await requireReadyGroup(locals.supabase, groupId, userId);
	if (!result.ok) {
		if (result.reason === 'not_found') error(404, 'not_found');
		redirect(303, `/g/${groupId}`);
	}
	setActingMemberCookie(cookies, groupId, result.loaded.actingMemberId);
	return result.loaded.page;
}

export async function loadCreatorGroup(locals: App.Locals, groupId: string, cookies: Cookies) {
	const userId = requireUser(locals.userId);
	const result = await requireCreatorGroup(locals.supabase, groupId, userId);
	if (!result.ok) error(404, 'not_found');
	setActingMemberCookie(cookies, groupId, result.loaded.actingMemberId);
	return result.loaded.page;
}
