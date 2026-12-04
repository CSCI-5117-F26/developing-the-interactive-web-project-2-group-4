export type SaveStatus = 'saved' | 'pending' | 'saving' | 'error';

const RETRY_DELAY = 5000;

export class Autosaver<Patch extends object> {
	status = $state<SaveStatus>('saved');

	#save: (patch: Partial<Patch>) => Promise<void>;
	#delay: number;
	#pending: Partial<Patch> = {};
	#timer: ReturnType<typeof setTimeout> | undefined;
	#running: Promise<void> | undefined;

	constructor(save: (patch: Partial<Patch>) => Promise<void>, delay = 700) {
		this.#save = save;
		this.#delay = delay;
	}

	queue(patch: Partial<Patch>) {
		Object.assign(this.#pending, patch);
		this.status = 'pending';
		this.#schedule(this.#delay);
	}

	async flush(): Promise<void> {
		clearTimeout(this.#timer);
		this.#timer = undefined;
		while (this.#running) await this.#running;
		if (Object.keys(this.#pending).length === 0) return;

		const patch = this.#pending;
		this.#pending = {};
		this.status = 'saving';
		this.#running = this.#save(patch)
			.then(() => {
				if (this.#timer === undefined && Object.keys(this.#pending).length === 0) {
					this.status = 'saved';
				}
			})
			.catch(() => {
				this.#pending = { ...patch, ...this.#pending };
				this.status = 'error';
				this.#schedule(RETRY_DELAY);
			})
			.finally(() => {
				this.#running = undefined;
			});
		await this.#running;
	}

	#schedule(delay: number) {
		clearTimeout(this.#timer);
		this.#timer = setTimeout(() => void this.flush(), delay);
	}
}

const PRIORITY: SaveStatus[] = ['error', 'saving', 'pending', 'saved'];

export function combineStatus(...statuses: SaveStatus[]): SaveStatus {
	return PRIORITY.find((status) => statuses.includes(status)) ?? 'saved';
}