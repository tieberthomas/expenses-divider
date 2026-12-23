export function uniqueTrimmedNames(names: string[]): { ok: true; names: string[] } | { ok: false } {
	const trimmed = names.map((n) => n.trim()).filter((n) => n.length > 0);
	const seen = new Set<string>();
	for (const name of trimmed) {
		const key = name.toLowerCase();
		if (seen.has(key)) return { ok: false };
		seen.add(key);
	}
	return { ok: true, names: trimmed };
}
