import { defineParams } from '@sveltejs/kit/params';
import { isSavedList } from '#lib/utils/saved.ts';

export const params = defineParams({
	variation: (param) => (/^[1-9]\d{0,3}$/.test(param) ? Number(param) : undefined),
	savedList: (param) => (isSavedList(param) ? param : undefined)
});