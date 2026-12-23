export function memberInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length >= 2) {
		const a = parts[0]?.[0] ?? '';
		const b = parts[1]?.[0] ?? '';
		return (a + b).toUpperCase();
	}
	return name.trim().slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = ['#3b46d4', '#2f6b46', '#8a3b2a', '#6b4ea1'] as const;

export function avatarColor(index: number): string {
	return AVATAR_COLORS[index % AVATAR_COLORS.length] ?? AVATAR_COLORS[0];
}
