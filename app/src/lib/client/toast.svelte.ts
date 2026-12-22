import { TOASTS } from '#lib/constants/toasts.ts';
import type { ToastTone } from '#lib/types/toast.ts';

export type ToastKey = keyof typeof TOASTS;

interface ActiveToast {
	id: number;
	text: string;
	tone: ToastTone;
}

const DURATION_MS = 3200;
const ERROR_DURATION_MS = 5000;
const MAX_VISIBLE = 3;

class Toasts {
	items = $state<ActiveToast[]>([]);
	#nextId = 0;

	show(key: ToastKey) {
		const { text, tone } = TOASTS[key];
		const id = ++this.#nextId;
		this.items = [...this.items.filter((toast) => toast.text !== text), { id, text, tone }].slice(
			-MAX_VISIBLE
		);
		setTimeout(() => this.dismiss(id), tone === 'error' ? ERROR_DURATION_MS : DURATION_MS);
	}

	dismiss(id: number) {
		this.items = this.items.filter((toast) => toast.id !== id);
	}
}

export const toasts = new Toasts();