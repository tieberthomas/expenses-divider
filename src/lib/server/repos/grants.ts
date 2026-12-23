import type { DbClient } from './db';

export async function ensureGroupGrant(db: DbClient, groupId: string, userId: string) {
	await db
		.from('group_access_grants')
		.upsert(
			{ group_id: groupId, auth_user_id: userId },
			{ onConflict: 'group_id,auth_user_id', ignoreDuplicates: true }
		);
}
