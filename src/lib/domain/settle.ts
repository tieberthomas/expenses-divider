export type Balance = { memberId: string; cents: number };
export type Transfer = { fromMemberId: string; toMemberId: string; amountCents: number };

export function suggestTransfers(balances: Balance[]): Transfer[] {
	const debtors = balances
		.filter((b) => b.cents < 0)
		.map((b) => ({ memberId: b.memberId, cents: -b.cents }))
		.sort((a, b) => b.cents - a.cents);
	const creditors = balances
		.filter((b) => b.cents > 0)
		.map((b) => ({ memberId: b.memberId, cents: b.cents }))
		.sort((a, b) => b.cents - a.cents);

	const transfers: Transfer[] = [];
	let i = 0;
	let j = 0;
	while (i < debtors.length && j < creditors.length) {
		const debtor = debtors[i];
		const creditor = creditors[j];
		if (!debtor || !creditor) break;
		const pay = Math.min(debtor.cents, creditor.cents);
		if (pay > 0) {
			transfers.push({
				fromMemberId: debtor.memberId,
				toMemberId: creditor.memberId,
				amountCents: pay
			});
			debtor.cents -= pay;
			creditor.cents -= pay;
		}
		if (debtor.cents === 0) i += 1;
		if (creditor.cents === 0) j += 1;
	}
	return transfers;
}

export function balancesFromLines(
	memberIds: string[],
	payments: { memberId: string; amountCents: number }[],
	costShares: { memberId: string; amountCents: number }[]
): Balance[] {
	const paid = new Map<string, number>();
	const owed = new Map<string, number>();
	for (const id of memberIds) {
		paid.set(id, 0);
		owed.set(id, 0);
	}
	for (const p of payments) {
		paid.set(p.memberId, (paid.get(p.memberId) ?? 0) + p.amountCents);
	}
	for (const s of costShares) {
		owed.set(s.memberId, (owed.get(s.memberId) ?? 0) + s.amountCents);
	}
	return memberIds.map((memberId) => ({
		memberId,
		cents: (paid.get(memberId) ?? 0) - (owed.get(memberId) ?? 0)
	}));
}
