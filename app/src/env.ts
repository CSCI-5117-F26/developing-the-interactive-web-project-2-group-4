import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	MONGODB_URI: {},
	MONGODB_DB: {},
	BETTER_AUTH_SECRET: {},
	BETTER_AUTH_URL: {},
	GEMINI_API_KEY: {}
});