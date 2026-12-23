import type { ExpenseLine } from './types';

export function evenCostShares(
	totalCents: number,
	memberIdsInGroupOrder: string[],
	payerIds: ReadonlySet<string>
): ExpenseLine[] {
	const n = memberIdsInGroupOrder.length;
	if (n === 0) return [];
	const base = Math.floor(totalCents / n);
	let remainder = totalCents - base * n;
	const payersFirst = memberIdsInGroupOrder.filter((id) => payerIds.has(id));
	const others = memberIdsInGroupOrder.filter((id) => !payerIds.has(id));
	const remainderOrder = [...payersFirst, ...others];
	const extra = new Map<string, number>();
	for (const id of remainderOrder) {
		if (remainder === 0) break;
		extra.set(id, 1);
		remainder -= 1;
	}
	return memberIdsInGroupOrder.map((memberId) => ({
		memberId,
		amountCents: base + (extra.get(memberId) ?? 0)
	}));
}
