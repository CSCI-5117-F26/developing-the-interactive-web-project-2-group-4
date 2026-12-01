import { MongoClient } from 'mongodb';
import { MONGODB_DB, MONGODB_URI } from '$app/env/private';

const cache = globalThis as typeof globalThis & { __mongoClient?: MongoClient };

export const client = (cache.__mongoClient ??= new MongoClient(MONGODB_URI));

export const db = client.db(MONGODB_DB);