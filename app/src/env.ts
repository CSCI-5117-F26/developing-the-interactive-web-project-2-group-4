import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	MONGODB_URI: {},
	MONGODB_DB: {},
	BETTER_AUTH_SECRET: {},
	BETTER_AUTH_URL: {},
	GEMINI_API_KEY: {},
	R2_ENDPOINT: { schema: (value) => value },
	R2_BUCKET_NAME: { schema: (value) => value },
	R2_ACCESS_KEY_ID: { schema: (value) => value },
	R2_SECRET_ACCESS_KEY: { schema: (value) => value }
});
