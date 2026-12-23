import { balancesFromLines, suggestTransfers } from '$lib/domain/settle';
import { isUuid } from '$lib/uuid-utils';
import { listExpenses } from '$lib/server/repos/expenses';
import { ensureGroupGrant } from '$lib/server/repos/grants';
import { getGroupById } from '$lib/server/repos/groups';
import { getActingMemberId } from '$lib/server/repos/identities';
import { listMembers } from '$lib/server/repos/members';
import type { DbClient } from '$lib/server/repos/db';
import type { GroupAccess, LoadedGroup, ReadyLoadedGroup } from './types';

export async function loadGroupAccess(
	db: DbClient,
	groupId: string,
	userId: string
): Promise<GroupAccess | null> {
	if (!isUuid(groupId)) return null;
	await ensureGroupGrant(db, groupId, userId);
	const group = await getGroupById(db, groupId);
	if (!group) return null;
	const members = await listMembers(db, groupId);
	const actingMemberId = await getActingMemberId(db, groupId, userId);
	return { group, members, actingMemberId };
}

export async function openGroup(
	db: DbClient,
	groupId: string,
	userId: string
): Promise<LoadedGroup | null> {
	const access = await loadGroupAccess(db, groupId, userId);
	if (!access) return null;

	if (!access.actingMemberId) {
		return {
			page: {
				kind: 'claim',
				group: { id: access.group.id, name: access.group.name },
				members: access.members
			},
			actingMemberId: null
		};
	}

	const expenses = await listExpenses(db, groupId);
	const allPayments = expenses.flatMap((e) => e.payments);
	const allShares = expenses.flatMap((e) => e.costShares);
	const balances = balancesFromLines(
		access.members.map((m) => m.id),
		allPayments,
		allShares
	);
	const transfers = suggestTransfers(balances);

	return {
		page: {
			kind: 'ready',
			group: access.group,
			members: access.members,
			expenses,
			balances,
			transfers
		},
		actingMemberId: access.actingMemberId
	};
}

export async function requireReadyGroup(
	db: DbClient,
	groupId: string,
	userId: string
): Promise<
	{ ok: true; loaded: ReadyLoadedGroup } | { ok: false; reason: 'not_found' | 'need_claim' }
> {
	const loaded = await openGroup(db, groupId, userId);
	if (!loaded) return { ok: false, reason: 'not_found' };
	if (loaded.page.kind !== 'ready' || !loaded.actingMemberId) {
		return { ok: false, reason: 'need_claim' };
	}
	return {
		ok: true,
		loaded: { page: loaded.page, actingMemberId: loaded.actingMemberId }
	};
}

export async function requireCreatorGroup(
	db: DbClient,
	groupId: string,
	userId: string
): Promise<{ ok: true; loaded: ReadyLoadedGroup } | { ok: false; reason: 'not_found' }> {
	const ready = await requireReadyGroup(db, groupId, userId);
	if (!ready.ok) return { ok: false, reason: 'not_found' };
	if (ready.loaded.actingMemberId !== ready.loaded.page.group.creatorMemberId) {
		return { ok: false, reason: 'not_found' };
	}
	return ready;
}
