import type { AuthSession } from '#lib/server/auth/auth.ts';

declare global {
	namespace App {
		interface Locals {
			user: AuthSession['user'] | null;
			session: AuthSession['session'] | null;
		}
	}
}

export {};