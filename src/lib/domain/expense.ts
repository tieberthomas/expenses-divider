import { evenCostShares } from './split';
import type { ExpenseLine, SplitMode } from './types';

export type ExpenseLinesError = 'error_amount' | 'error_payments_sum' | 'error_shares_sum';

export function validateExpenseLines(input: {
	amountCents: number;
	payments: ExpenseLine[];
	costShares: ExpenseLine[];
}): ExpenseLinesError | null {
	if (input.amountCents <= 0) return 'error_amount';
	if (input.payments.some((p) => p.amountCents <= 0)) return 'error_payments_sum';
	if (input.costShares.some((s) => s.amountCents < 0)) return 'error_shares_sum';
	const paySum = input.payments.reduce((sum, p) => sum + p.amountCents, 0);
	const shareSum = input.costShares.reduce((sum, s) => sum + s.amountCents, 0);
	if (paySum !== input.amountCents) return 'error_payments_sum';
	if (shareSum !== input.amountCents) return 'error_shares_sum';
	return null;
}

export function getCostSharesForSplit(input: {
	splitMode: SplitMode;
	amountCents: number;
	includedMemberIdsInGroupOrder: string[];
	payerIds: ReadonlySet<string>;
	customCentsByMemberId: Record<string, number>;
}):
	| { ok: true; costShares: ExpenseLine[] }
	| { ok: false; error: 'error_need_split_member' | 'error_shares_sum' } {
	if (input.includedMemberIdsInGroupOrder.length === 0) {
		return { ok: false, error: 'error_need_split_member' };
	}
	if (input.splitMode === 'even') {
		return {
			ok: true,
			costShares: evenCostShares(
				input.amountCents,
				input.includedMemberIdsInGroupOrder,
				input.payerIds
			)
		};
	}
	const costShares: ExpenseLine[] = [];
	let shareSum = 0;
	for (const id of input.includedMemberIdsInGroupOrder) {
		const cents = input.customCentsByMemberId[id];
		if (cents === undefined || cents < 0) {
			return { ok: false, error: 'error_shares_sum' };
		}
		if (cents === 0) continue;
		shareSum += cents;
		costShares.push({ memberId: id, amountCents: cents });
	}
	if (shareSum !== input.amountCents) {
		return { ok: false, error: 'error_shares_sum' };
	}
	return { ok: true, costShares };
}
