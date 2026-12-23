import { parseEuroToCents } from '$lib/domain/money';
import type { SplitMode } from '$lib/domain/types';
import { isUuid } from '$lib/uuid-utils';
import type { AppErrorKey } from '$lib/app/errors';

type Parsed<T> =
	{ ok: true; value: T } | { ok: false; errorKey: Exclude<AppErrorKey, 'not_found'> };

export function parseCreateGroupForm(form: FormData): Parsed<{
	groupName: string;
	creatorName: string;
	otherNames: string[];
}> {
	const groupName = String(form.get('name') ?? '').trim();
	const creatorName = String(form.get('yourName') ?? '').trim();
	const otherNames = form.getAll('otherName').map((v) => String(v));
	if (!groupName || !creatorName) return { ok: false, errorKey: 'error_names_required' };
	return { ok: true, value: { groupName, creatorName, otherNames } };
}

export function parseRequiredName(form: FormData, field: string): Parsed<{ name: string }> {
	const name = String(form.get(field) ?? '').trim();
	if (!name) return { ok: false, errorKey: 'error_names_required' };
	return { ok: true, value: { name } };
}

export function parseMemberId(form: FormData): Parsed<{ memberId: string }> {
	const memberId = String(form.get('memberId') ?? '');
	if (!isUuid(memberId)) return { ok: false, errorKey: 'error_generic' };
	return { ok: true, value: { memberId } };
}

export function parseExpenseForm(form: FormData): Parsed<{
	description: string;
	amountCents: number;
	payerId: string;
	splitMode: SplitMode;
	includedMemberIds: string[];
	customCentsByMemberId: Record<string, number>;
}> {
	const description = String(form.get('description') ?? '');
	const amountCents = parseEuroToCents(String(form.get('amount') ?? ''));
	if (amountCents === null || amountCents <= 0) {
		return { ok: false, errorKey: 'error_amount' };
	}

	const payerId = String(form.get('payerId') ?? '');
	if (!payerId) return { ok: false, errorKey: 'error_need_payer' };

	const splitMode: SplitMode = String(form.get('splitMode')) === 'custom' ? 'custom' : 'even';
	const includedMemberIds = form
		.getAll('shareMember')
		.map((v) => String(v))
		.filter(Boolean);
	if (includedMemberIds.length === 0) {
		return { ok: false, errorKey: 'error_need_split_member' };
	}

	const customCentsByMemberId: Record<string, number> = {};
	if (splitMode === 'custom') {
		for (const id of includedMemberIds) {
			const cents = parseEuroToCents(String(form.get(`custom-${id}`) ?? ''));
			if (cents === null || cents < 0) {
				return { ok: false, errorKey: 'error_shares_sum' };
			}
			customCentsByMemberId[id] = cents;
		}
	}

	return {
		ok: true,
		value: {
			description,
			amountCents,
			payerId,
			splitMode,
			includedMemberIds,
			customCentsByMemberId
		}
	};
}
