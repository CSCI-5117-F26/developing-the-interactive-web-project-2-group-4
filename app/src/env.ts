import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	MONGODB_URI: {
		description: 'MongoDB connection string, e.g. a MongoDB Atlas SRV URI'
	},
	MONGODB_DB: {
		description: 'Name of the MongoDB database (defaults to "recipe-tracker")',
		schema: (value) => value || 'recipe-tracker'
	},
	BETTER_AUTH_SECRET: {
		description: 'Random secret used by betterAuth to sign sessions (openssl rand -base64 32)'
	},
	BETTER_AUTH_URL: {
		description: 'Public base URL of the app, e.g. https://recipe-tracker.vercel.app',
		schema: optional
	},
	GOOGLE_CLIENT_ID: {
		description: 'Google OAuth client ID (optional; enables "Sign in with Google")',
		schema: optional
	},
	GOOGLE_CLIENT_SECRET: {
		description: 'Google OAuth client secret (optional)',
		schema: optional
	}
});