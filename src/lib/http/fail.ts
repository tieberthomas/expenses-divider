import { error, fail } from '@sveltejs/kit';
import type { AppErrorKey } from '$lib/app/errors';

export function failError(errorKey: Exclude<AppErrorKey, 'not_found'>) {
	return fail(400, { errorKey });
}

export function respondAppError(err: AppErrorKey) {
	if (err === 'not_found') error(404, 'not_found');
	return failError(err);
}
