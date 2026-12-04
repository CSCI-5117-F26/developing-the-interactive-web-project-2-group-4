import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import {
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET
} from '$app/env/private';
import { client, db } from '#lib/server/db/client.ts';

export const auth = betterAuth({
	secret: BETTER_AUTH_SECRET,
	baseURL: BETTER_AUTH_URL,
	database: mongodbAdapter(db, { client }),
	emailAndPassword: { enabled: true },
	user: {
		additionalFields: {
			favorites: { type: 'string[]', defaultValue: () => [], input: false },
			tryLater: { type: 'string[]', defaultValue: () => [], input: false }
		}
	},
	socialProviders:
		GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
			? { google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET } }
			: {},
	plugins: [sveltekitCookies(getRequestEvent)]
});

export type AuthSession = typeof auth.$Infer.Session;