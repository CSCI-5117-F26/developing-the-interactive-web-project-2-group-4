import { building } from '$app/env';
import { getAuth } from '#lib/server/auth/auth.ts';
import type { Handle } from '@sveltejs/kit/hooks';
import { svelteKitHandler } from 'better-auth/svelte-kit';

export const handle: Handle = async ({ event, resolve }) => {
	if (building) {
		return resolve(event);
	}
    const auth = getAuth();

	if (!event.url.pathname.startsWith('/api/auth/')) {
		const session = await auth.api.getSession({ headers: event.request.headers });
		event.locals.user = session?.user ?? null;
		event.locals.session = session?.session ?? null;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};