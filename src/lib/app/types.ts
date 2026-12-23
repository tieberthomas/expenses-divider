import type { Balance, Transfer } from '$lib/domain/settle';
import type { Expense, Member } from '$lib/domain/types';

export type GroupClaimData = {
	kind: 'claim';
	group: { id: string; name: string };
	members: Member[];
};

export type GroupPageData = {
	kind: 'ready';
	group: { id: string; name: string; creatorMemberId: string };
	members: Member[];
	expenses: Expense[];
	balances: Balance[];
	transfers: Transfer[];
};

export type LoadedGroup = {
	page: GroupClaimData | GroupPageData;
	actingMemberId: string | null;
};

export type ReadyLoadedGroup = {
	page: GroupPageData;
	actingMemberId: string;
};

export type HomeGroup = {
	id: string;
	name: string;
	members: { id: string; name: string }[];
};

export type GroupAccess = {
	group: { id: string; name: string; creatorMemberId: string };
	members: Member[];
	actingMemberId: string | null;
};
