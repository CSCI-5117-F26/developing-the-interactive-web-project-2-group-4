import { error, redirect } from '@sveltejs/kit';

export function requirePageUser(locals: App.Locals) {
	if (!locals.user) redirect(303, '/');
	return locals.user;
}

export function requireApiUser(locals: App.Locals) {
	if (!locals.user) error(401, 'Please sign in.');
	return locals.user;
}