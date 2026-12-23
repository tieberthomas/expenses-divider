export type SplitMode = 'even' | 'custom';

export type ExpenseLine = {
	memberId: string;
	amountCents: number;
};

export type Member = {
	id: string;
	name: string;
	createdAt: string;
};

export type Expense = {
	id: string;
	description: string | null;
	amountCents: number;
	splitMode: SplitMode;
	recordedByMemberId: string;
	payments: ExpenseLine[];
	costShares: ExpenseLine[];
};
