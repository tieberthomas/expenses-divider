import { m } from '$lib/paraglide/messages';

export type Toast = {
	id: number;
	message: string;
};

const EXPECTED_ERROR_KEYS = new Set([
	'error_names_required',
	'error_duplicate_names',
	'error_amount',
	'error_payments_sum',
	'error_shares_sum',
	'error_need_split_member',
	'error_need_identity',
	'error_need_payer'
]);

let nextId = 1;
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export const toasts = $state<Toast[]>([]);

export function isExpectedActionError(errorKey: unknown): boolean {
	return typeof errorKey === 'string' && EXPECTED_ERROR_KEYS.has(errorKey);
}

export function showToast(message: string) {
	const id = nextId++;
	toasts.push({ id, message });
	timers.set(
		id,
		setTimeout(() => dismissToast(id), 10_000)
	);
}

export function showUnexpectedError() {
	showToast(m.error_generic());
}

export function dismissToast(id: number) {
	const timer = timers.get(id);
	if (timer) clearTimeout(timer);
	timers.delete(id);
	const index = toasts.findIndex((toast) => toast.id === id);
	if (index !== -1) toasts.splice(index, 1);
}
