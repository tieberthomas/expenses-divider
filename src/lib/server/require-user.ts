import { error } from '@sveltejs/kit';

export function requireUser(userId: string | null): string {
	if (!userId) error(503, 'Auth is not available');
	return userId;
}
