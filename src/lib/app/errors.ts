export type AppErrorKey =
	| 'error_generic'
	| 'error_names_required'
	| 'error_duplicate_names'
	| 'error_amount'
	| 'error_payments_sum'
	| 'error_shares_sum'
	| 'error_need_split_member'
	| 'error_need_identity'
	| 'error_need_payer'
	| 'not_found';

export type AppResult<T, E extends AppErrorKey = AppErrorKey> =
	{ ok: true; value: T } | { ok: false; error: E };
