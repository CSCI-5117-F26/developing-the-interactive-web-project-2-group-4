import {
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	MONGODB_DB,
	MONGODB_URI
} from '$app/env/private';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { betterAuth } from 'better-auth';
import { MongoClient } from 'mongodb';

function createAuth() {
	if (!MONGODB_URI || !MONGODB_DB|| !BETTER_AUTH_SECRET || !BETTER_AUTH_URL) {
		throw new Error('Set the MongoDB and Better Auth variables in app/.env.');
	}

	const client = new MongoClient(MONGODB_URI);

	return betterAuth({
		baseURL: BETTER_AUTH_URL,
		secret: BETTER_AUTH_SECRET,
		database: mongodbAdapter(client.db(MONGODB_DB), { client }),
		emailAndPassword: { enabled: true },
		user: { modelName: 'auth_users' },
		session: { modelName: 'auth_sessions' },
		account: { modelName: 'auth_accounts' },
		verification: { modelName: 'auth_verifications' }
	});
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
	return (auth ??= createAuth());
}

export type AuthSession = ReturnType<typeof createAuth>['$Infer']['Session'];