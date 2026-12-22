import {
	R2_ACCESS_KEY_ID,
	R2_BUCKET_NAME,
	R2_ENDPOINT,
	R2_SECRET_ACCESS_KEY
} from '$app/env/private';
import {
	GetObjectCommand,
	PutObjectCommand,
	S3Client,
	S3ServiceException
} from '@aws-sdk/client-s3';
import { error, redirect } from '@sveltejs/kit';
import { createHash } from 'node:crypto';

const dataUrlPattern = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const keyPattern = /^(?:profiles|recipes)\/[a-f0-9]{64}\.(?:jpg|png|webp)$/;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

let client: S3Client | undefined;

function r2() {
	if (!R2_ENDPOINT || !R2_BUCKET_NAME || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
		error(503, 'Image storage is not configured.');
	}

	return (client ??= new S3Client({
		region: 'auto',
		endpoint: R2_ENDPOINT,
		forcePathStyle: true,
		requestChecksumCalculation: 'WHEN_REQUIRED',
		responseChecksumValidation: 'WHEN_REQUIRED',
		credentials: {
			accessKeyId: R2_ACCESS_KEY_ID,
			secretAccessKey: R2_SECRET_ACCESS_KEY
		}
	}));
}

function imageType(bytes: Buffer) {
	if (bytes.length >= 3 && bytes.subarray(0, 3).toString('hex') === 'ffd8ff') {
		return { mime: 'image/jpeg', extension: 'jpg' };
	}
	if (bytes.length >= 8 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
		return { mime: 'image/png', extension: 'png' };
	}
	if (
		bytes.length >= 12 &&
		bytes.toString('ascii', 0, 4) === 'RIFF' &&
		bytes.toString('ascii', 8, 12) === 'WEBP'
	) {
		return { mime: 'image/webp', extension: 'webp' };
	}
}

export function validateImage(bytes: Buffer, mime: string) {
	if (bytes.length > MAX_IMAGE_BYTES) error(413, 'Image is too large (max 4 MB).');
	const type = imageType(bytes);
	if (!type || type.mime !== mime) error(400, 'Upload a JPEG, PNG or WebP image.');
	return type;
}

export async function storeImage(dataUrl: string, folder: 'profiles' | 'recipes'): Promise<string> {
	const match = dataUrlPattern.exec(dataUrl);
	if (!match) error(400, 'Upload a JPEG, PNG or WebP image.');

	const bytes = Buffer.from(match[2], 'base64');
	const { mime, extension } = validateImage(bytes, match[1]);
	// Immutable, content-based keys make retries safe and let copied variations share the photo.
	const key = `${folder}/${createHash('sha256').update(bytes).digest('hex')}.${extension}`;
	const s3 = r2();
	try {
		await s3.send(
			new PutObjectCommand({
				Bucket: R2_BUCKET_NAME,
				Key: key,
				Body: bytes,
				ContentType: mime
			})
		);
	} catch {
		error(502, 'Could not upload the photo. Please try again.');
	}
	return key;
}

export function imageSource(picture: string | null | undefined, path: string): string | null {
	if (!picture) return null;
	return keyPattern.test(picture) ? `${path}?v=${picture.split('/')[1]}` : picture;
}

export async function imageResponse(picture: string | null): Promise<Response> {
	if (!picture) error(404, 'Photo not found.');
	const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };

	if (keyPattern.test(picture)) {
		const s3 = r2();
		let object;
		try {
			object = await s3.send(new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: picture }));
		} catch (cause) {
			if (cause instanceof S3ServiceException && cause.$metadata.httpStatusCode === 404) {
				error(404, 'Photo not found.');
			}
			error(502, 'Could not load the photo.');
		}
		if (!object.Body) error(404, 'Photo not found.');
		const mime = picture.endsWith('.jpg')
			? 'image/jpeg'
			: picture.endsWith('.png')
				? 'image/png'
				: 'image/webp';
		return new Response(object.Body.transformToWebStream(), {
			headers: { ...headers, 'content-type': mime }
		});
	}

	const legacy = dataUrlPattern.exec(picture);
	if (legacy) {
		return new Response(Buffer.from(legacy[2], 'base64'), {
			headers: { ...headers, 'content-type': legacy[1] }
		});
	}
	if (/^https?:\/\//.test(picture)) redirect(302, picture);
	error(404, 'Photo not found.');
}
