const circle = (cx: number, cy: number, r: number) =>
	`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export const ICONS = {
	home: ['M3 11l9-7 9 7', 'M5 10v10h14V10'],
	back: ['M15 18l-6-6 6-6'],
	search: [circle(11, 11, 7), 'M20 20l-3.5-3.5'],
	user: [circle(12, 8, 4), 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'],
	pencil: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
	trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 10v7M14 10v7'],
	check: ['M5 12l5 5 9-10'],
	camera: ['M4 8h3l2-3h6l2 3h3v11H4z', circle(12, 13, 3.5)],
	clock: [circle(12, 12, 9), 'M12 7v5l3 2'],
	close: ['M6 6l12 12', 'M18 6L6 18'],
	plus: ['M12 5v14', 'M5 12h14'],
	alert: [circle(12, 12, 9), 'M12 7v6', 'M12 16.5v.5'],
	list: ['M8 6h12M8 12h12M8 18h12', circle(4, 6, 1), circle(4, 12, 1), circle(4, 18, 1)],
	knife: ['M3 20L14 9', 'M14 9l4-4 2 2-4 4', 'M3 20h18'],
	pot: ['M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z', 'M9 7c0-1.5 1-2 1-3.5M14 7c0-1.5 1-2 1-3.5'],
	nutrition: ['M12 3v18', 'M5 9h14', 'M7 15h10', circle(12, 12, 9)],
	notes: ['M5 3h10l4 4v14H5z', 'M9 11h6M9 15h6'],
	heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
	star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
	globe: [
		circle(12, 12, 9),
		'M3 12h18',
		'M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9z'
	],
	compass: [circle(12, 12, 9), 'M15.5 8.5l-2 5-5 2 2-5z'],
	arrowRight: ['M5 12h14', 'M13 6l6 6-6 6'],
	chevronDown: ['M6 9l6 6 6-6']
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ICONS;
