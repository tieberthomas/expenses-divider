import { dev } from '$app/environment';
import type { Cookies } from '@sveltejs/kit';
import { isUuid } from '$lib/uuid-utils';

const PREFIX = 'acting_member_';
const MAX_AGE = 60 * 60 * 24 * 400;

export function actingMemberCookieName(groupId: string) {
	return `${PREFIX}${groupId}`;
}

export function setActingMemberCookie(cookies: Cookies, groupId: string, memberId: string) {
	cookies.set(actingMemberCookieName(groupId), memberId, {
		path: '/',
		httpOnly: false,
		sameSite: 'lax',
		secure: !dev,
		maxAge: MAX_AGE
	});
}

export function readActingMemberCookie(groupId: string): string | null {
	if (typeof document === 'undefined') return null;
	const name = actingMemberCookieName(groupId);
	for (const part of document.cookie.split(';')) {
		const trimmed = part.trim();
		const eq = trimmed.indexOf('=');
		if (eq === -1) continue;
		if (trimmed.slice(0, eq) !== name) continue;
		const value = decodeURIComponent(trimmed.slice(eq + 1));
		return isUuid(value) ? value : null;
	}
	return null;
}
