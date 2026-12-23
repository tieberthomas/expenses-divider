import type { Expense, ExpenseLine, SplitMode } from '$lib/domain/types';
import type { DbClient } from './db';

export async function listExpenses(db: DbClient, groupId: string): Promise<Expense[]> {
	const { data: expenseRows } = await db
		.from('expenses')
		.select('id, description, amount_cents, split_mode, recorded_by_member_id, created_at')
		.eq('group_id', groupId)
		.order('created_at', { ascending: true });

	const ids = (expenseRows ?? []).map((e) => e.id as string);
	if (ids.length === 0) return [];

	const payments = await db
		.from('payments')
		.select('expense_id, member_id, amount_cents')
		.eq('group_id', groupId);
	const shares = await db
		.from('cost_shares')
		.select('expense_id, member_id, amount_cents')
		.eq('group_id', groupId);
	const paymentRows = (payments.data ?? []) as {
		expense_id: string;
		member_id: string;
		amount_cents: number;
	}[];
	const shareRows = (shares.data ?? []) as {
		expense_id: string;
		member_id: string;
		amount_cents: number;
	}[];

	return (expenseRows ?? []).map((e) => ({
		id: e.id as string,
		description: (e.description as string | null) ?? null,
		amountCents: e.amount_cents as number,
		splitMode: e.split_mode as SplitMode,
		recordedByMemberId: e.recorded_by_member_id as string,
		payments: paymentRows
			.filter((p) => p.expense_id === e.id)
			.map((p) => ({ memberId: p.member_id, amountCents: p.amount_cents })),
		costShares: shareRows
			.filter((s) => s.expense_id === e.id)
			.map((s) => ({ memberId: s.member_id, amountCents: s.amount_cents }))
	}));
}

export async function insertExpenseWithLines(
	db: DbClient,
	input: {
		groupId: string;
		actingMemberId: string;
		description: string | null;
		amountCents: number;
		splitMode: SplitMode;
		payments: ExpenseLine[];
		costShares: ExpenseLine[];
	}
): Promise<boolean> {
	const { data: expense, error: expenseError } = await db
		.from('expenses')
		.insert({
			group_id: input.groupId,
			description: input.description,
			amount_cents: input.amountCents,
			split_mode: input.splitMode,
			recorded_by_member_id: input.actingMemberId,
			updated_by_member_id: input.actingMemberId
		})
		.select('id')
		.single();
	if (expenseError || !expense) return false;
	const expenseId = expense.id as string;

	const rollback = () => db.from('expenses').delete().eq('id', expenseId);

	const { error: paymentsError } = await db.from('payments').insert(
		input.payments.map((p) => ({
			group_id: input.groupId,
			expense_id: expenseId,
			member_id: p.memberId,
			amount_cents: p.amountCents
		}))
	);
	if (paymentsError) {
		await rollback();
		return false;
	}

	const shares = input.costShares.filter((s) => s.amountCents > 0);
	if (shares.length > 0) {
		const { error: sharesError } = await db.from('cost_shares').insert(
			shares.map((s) => ({
				group_id: input.groupId,
				expense_id: expenseId,
				member_id: s.memberId,
				amount_cents: s.amountCents
			}))
		);
		if (sharesError) {
			await rollback();
			return false;
		}
	}

	return true;
}
