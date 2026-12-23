import type { Member } from '$lib/domain/types';
import type { DbClient } from './db';

export async function listMembers(db: DbClient, groupId: string): Promise<Member[]> {
	const { data } = await db
		.from('group_members')
		.select('id, name, created_at')
		.eq('group_id', groupId)
		.order('created_at', { ascending: true })
		.order('id', { ascending: true });
	return (data ?? []).map((row) => ({
		id: row.id as string,
		name: row.name as string,
		createdAt: row.created_at as string
	}));
}

export async function insertMember(
	db: DbClient,
	groupId: string,
	name: string
): Promise<{ id: string } | null> {
	const { data, error } = await db
		.from('group_members')
		.insert({ group_id: groupId, name })
		.select('id')
		.single();
	if (error || !data) return null;
	return { id: data.id as string };
}
