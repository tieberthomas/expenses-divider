import { redirect } from '@sveltejs/kit';
import { recordExpense } from '$lib/app/expenses';
import { failError } from '$lib/http/fail';
import { parseExpenseForm } from '$lib/http/forms';
import { loadReadyGroup } from '$lib/http/group-load';
import { requireUser } from '$lib/server/require-user';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, cookies }) => {
	return loadReadyGroup(locals, params.groupId, cookies);
};

export const actions: Actions = {
	default: async ({ request, locals, params }) => {
		const userId = requireUser(locals.userId);
		const parsed = parseExpenseForm(await request.formData());
		if (!parsed.ok) return failError(parsed.errorKey);
		const saved = await recordExpense(locals.supabase, {
			groupId: params.groupId,
			userId,
			...parsed.value
		});
		if (!saved.ok) return failError(saved.error);
		redirect(303, `/g/${params.groupId}`);
	}
};
