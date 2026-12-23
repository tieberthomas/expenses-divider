import { uniqueTrimmedNames } from '$lib/domain/names';
import { insertPublicGroup } from '$lib/server/repos/groups';
import type { DbClient } from '$lib/server/repos/db';
import type { AppResult } from './errors';

export async function createPublicGroup(
	db: DbClient,
	userId: string,
	input: { groupName: string; creatorName: string; otherNames: string[] }
): Promise<
	AppResult<{ id: string; creatorMemberId: string }, 'error_duplicate_names' | 'error_generic'>
> {
	const names = uniqueTrimmedNames([input.creatorName, ...input.otherNames]);
	if (!names.ok) return { ok: false, error: 'error_duplicate_names' };
	const creatorName = names.names[0];
	if (!creatorName) return { ok: false, error: 'error_generic' };
	const created = await insertPublicGroup(db, {
		name: input.groupName,
		creatorName,
		otherNames: names.names.slice(1),
		authUserId: userId
	});
	if (!created) return { ok: false, error: 'error_generic' };
	return { ok: true, value: created };
}
