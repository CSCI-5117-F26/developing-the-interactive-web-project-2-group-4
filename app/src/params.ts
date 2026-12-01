import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
	variation: (param) => (/^[1-9]\d{0,3}$/.test(param) ? Number(param) : undefined)
});