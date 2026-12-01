export function formatQuantity(value: number): string {
	if (!Number.isFinite(value) || value === 0) return '';
	return String(Math.round(value * 100) / 100);
}

export function parseQuantity(input: string): number | null {
	const text = input.trim();
	if (text === '') return 0;

	const mixed = /^(\d+)\s+(\d+)\/(\d+)$/.exec(text);
	if (mixed) return toQuantity(Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]));

	const fraction = /^(\d+)\/(\d+)$/.exec(text);
	if (fraction) return toQuantity(Number(fraction[1]) / Number(fraction[2]));

	return /^\d*\.?\d+$/.test(text) ? toQuantity(Number(text)) : null;
}

function toQuantity(value: number): number | null {
	return Number.isFinite(value) && value >= 0 ? value : null;
}