import { insertMember } from '$lib/server/repos/members';
import type { DbClient } from '$lib/server/repos/db';
import type { AppResult } from './errors';
import { loadGroupAccess } from './open-group';

export async function addMemberAsCreator(
	db: DbClient,
	input: { groupId: string; userId: string; name: string }
): Promise<AppResult<Record<string, never>, 'not_found' | 'error_duplicate_names'>> {
	const access = await loadGroupAccess(db, input.groupId, input.userId);
	if (!access || access.actingMemberId !== access.group.creatorMemberId) {
		return { ok: false, error: 'not_found' };
	}
	const member = await insertMember(db, input.groupId, input.name);
	if (!member) return { ok: false, error: 'error_duplicate_names' };
	return { ok: true, value: {} };
}
