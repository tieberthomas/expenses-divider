import type { DbClient } from './db';

export async function getActingMemberId(
	db: DbClient,
	groupId: string,
	userId: string
): Promise<string | null> {
	const { data } = await db
		.from('group_member_identities')
		.select('group_member_id')
		.eq('group_id', groupId)
		.eq('auth_user_id', userId)
		.maybeSingle();
	return (data?.group_member_id as string | undefined) ?? null;
}

export async function insertIdentity(
	db: DbClient,
	input: { groupId: string; memberId: string; userId: string }
): Promise<boolean> {
	const { error } = await db.from('group_member_identities').insert({
		group_id: input.groupId,
		group_member_id: input.memberId,
		auth_user_id: input.userId
	});
	return !error;
}
