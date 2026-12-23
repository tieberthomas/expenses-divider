import type { DbClient } from './db';

export type GroupRecord = {
	id: string;
	name: string;
	creatorMemberId: string;
};

export type HomeGroupRecord = {
	id: string;
	name: string;
	members: { id: string; name: string }[];
};

export async function insertPublicGroup(
	db: DbClient,
	input: {
		name: string;
		creatorName: string;
		otherNames: string[];
		authUserId: string;
	}
): Promise<{ id: string; creatorMemberId: string } | null> {
	const groupId = crypto.randomUUID();
	const creatorMemberId = crypto.randomUUID();
	const { error } = await db.rpc('insert_public_group', {
		p_group_id: groupId,
		p_name: input.name,
		p_currency_code: 'EUR',
		p_access_mode: 'public',
		p_creator_member_id: creatorMemberId,
		p_creator_name: input.creatorName,
		p_other_names: input.otherNames,
		p_auth_user_id: input.authUserId
	});
	if (error) return null;
	return { id: groupId, creatorMemberId };
}

export async function getGroupById(db: DbClient, groupId: string): Promise<GroupRecord | null> {
	const { data, error } = await db
		.from('groups')
		.select('id, name, creator_member_id')
		.eq('id', groupId)
		.maybeSingle();
	if (error || !data) return null;
	return {
		id: data.id as string,
		name: data.name as string,
		creatorMemberId: data.creator_member_id as string
	};
}

export async function listHomeGroups(db: DbClient): Promise<HomeGroupRecord[]> {
	const { data: groupRows, error } = await db
		.from('groups')
		.select('id, name, created_at')
		.order('created_at', { ascending: false });
	if (error || !groupRows) return [];

	const ids = groupRows.map((g) => g.id as string);
	if (ids.length === 0) return [];

	const { data: memberRows } = await db
		.from('group_members')
		.select('id, group_id, name, created_at')
		.in('group_id', ids)
		.order('created_at', { ascending: true });

	const byGroup = new Map<string, { id: string; name: string }[]>();
	for (const row of memberRows ?? []) {
		const gid = row.group_id as string;
		const list = byGroup.get(gid) ?? [];
		list.push({ id: row.id as string, name: row.name as string });
		byGroup.set(gid, list);
	}

	return groupRows.map((g) => ({
		id: g.id as string,
		name: g.name as string,
		members: byGroup.get(g.id as string) ?? []
	}));
}
