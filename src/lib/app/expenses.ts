import { getCostSharesForSplit, validateExpenseLines } from '$lib/domain/expense';
import type { SplitMode } from '$lib/domain/types';
import { insertExpenseWithLines } from '$lib/server/repos/expenses';
import type { DbClient } from '$lib/server/repos/db';
import type { AppResult } from './errors';
import { loadGroupAccess } from './open-group';

export async function recordExpense(
	db: DbClient,
	input: {
		groupId: string;
		userId: string;
		description: string;
		amountCents: number;
		payerId: string;
		splitMode: SplitMode;
		includedMemberIds: string[];
		customCentsByMemberId: Record<string, number>;
	}
): Promise<
	AppResult<
		Record<string, never>,
		| 'error_need_identity'
		| 'error_need_payer'
		| 'error_need_split_member'
		| 'error_shares_sum'
		| 'error_amount'
		| 'error_payments_sum'
		| 'error_generic'
	>
> {
	const access = await loadGroupAccess(db, input.groupId, input.userId);
	if (!access?.actingMemberId) return { ok: false, error: 'error_need_identity' };

	const memberIds = new Set(access.members.map((m) => m.id));
	if (!memberIds.has(input.payerId)) return { ok: false, error: 'error_need_payer' };

	const includedInOrder = access.members
		.map((m) => m.id)
		.filter((id) => input.includedMemberIds.includes(id));
	const shares = getCostSharesForSplit({
		splitMode: input.splitMode,
		amountCents: input.amountCents,
		includedMemberIdsInGroupOrder: includedInOrder,
		payerIds: new Set([input.payerId]),
		customCentsByMemberId: input.customCentsByMemberId
	});
	if (!shares.ok) return { ok: false, error: shares.error };

	const payments = [{ memberId: input.payerId, amountCents: input.amountCents }];
	const invalid = validateExpenseLines({
		amountCents: input.amountCents,
		payments,
		costShares: shares.costShares
	});
	if (invalid) return { ok: false, error: invalid };

	const saved = await insertExpenseWithLines(db, {
		groupId: input.groupId,
		actingMemberId: access.actingMemberId,
		description: input.description.trim() || null,
		amountCents: input.amountCents,
		splitMode: input.splitMode,
		payments,
		costShares: shares.costShares
	});
	if (!saved) return { ok: false, error: 'error_generic' };
	return { ok: true, value: {} };
}
