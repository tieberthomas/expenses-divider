import { listHomeGroups as listHomeGroupRecords } from '$lib/server/repos/groups';
import type { DbClient } from '$lib/server/repos/db';
import type { HomeGroup } from './types';

export async function listHomeGroups(db: DbClient): Promise<HomeGroup[]> {
	return listHomeGroupRecords(db);
}
