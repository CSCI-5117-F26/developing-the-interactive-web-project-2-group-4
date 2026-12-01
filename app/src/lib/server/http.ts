import { error } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';
import * as v from 'valibot';

export function toObjectId(id: string): ObjectId {
	if (!/^[a-f\d]{24}$/i.test(id)) error(404, 'Not found');
	return new ObjectId(id);
}

export async function readBody<S extends v.GenericSchema>(
	request: Request,
	schema: S
): Promise<v.InferOutput<S>> {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		error(400, 'The request body must be JSON.');
	}
	const result = v.safeParse(schema, body);
	if (!result.success) error(400, v.summarize(result.issues));
	return result.output;
}