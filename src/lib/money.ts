export function formatEuro(cents: number, locale: string): string {
	return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-IE', {
		style: 'currency',
		currency: 'EUR'
	}).format(cents / 100);
}
