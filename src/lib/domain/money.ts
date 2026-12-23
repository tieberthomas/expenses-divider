const amountPattern = /^(?:\d+([.,]\d{1,2})?)$/;

export function parseEuroToCents(raw: string): number | null {
	const trimmed = raw.trim().replace(/\s/g, '');
	if (!trimmed || !amountPattern.test(trimmed)) return null;
	const normalized = trimmed.replace(',', '.');
	const [whole, fraction = ''] = normalized.split('.');
	const cents =
		Number.parseInt(whole, 10) * 100 + Number.parseInt(fraction.padEnd(2, '0') || '0', 10);
	if (!Number.isFinite(cents) || cents < 0) return null;
	return cents;
}
