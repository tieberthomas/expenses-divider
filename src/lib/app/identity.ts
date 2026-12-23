import { insertIdentity } from '$lib/server/repos/identities';
import { insertMember } from '$lib/server/repos/members';
import type { DbClient } from '$lib/server/repos/db';
import type { AppResult } from './errors';

export async function claimMember(
	db: DbClient,
	input: { groupId: string; userId: string; memberId: string }
): Promise<AppResult<{ memberId: string }, 'error_generic'>> {
	const inserted = await insertIdentity(db, {
		groupId: input.groupId,
		memberId: input.memberId,
		userId: input.userId
	});
	if (!inserted) return { ok: false, error: 'error_generic' };
	return { ok: true, value: { memberId: input.memberId } };
}

export async function joinAsNewMember(
	db: DbClient,
	input: { groupId: string; userId: string; name: string }
): Promise<AppResult<{ memberId: string }, 'error_duplicate_names' | 'error_generic'>> {
	const member = await insertMember(db, input.groupId, input.name);
	if (!member) return { ok: false, error: 'error_duplicate_names' };
	const inserted = await insertIdentity(db, {
		groupId: input.groupId,
		memberId: member.id,
		userId: input.userId
	});
	if (!inserted) return { ok: false, error: 'error_generic' };
	return { ok: true, value: { memberId: member.id } };
}
