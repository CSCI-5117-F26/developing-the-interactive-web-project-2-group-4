import { PHOTO_QUALITY } from '#lib/constants/images.ts';

interface Size {
	width: number;
	height: number;
}

interface DrawPlan extends Size {
	sx: number;
	sy: number;
	sw: number;
	sh: number;
}

async function draw(file: File, plan: (source: Size) => DrawPlan): Promise<HTMLCanvasElement> {
	const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
	const { sx, sy, sw, sh, width, height } = plan({ width: bitmap.width, height: bitmap.height });

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;

	const context = canvas.getContext('2d');
	if (!context) {
		bitmap.close();
		throw new Error('This browser cannot process images.');
	}
	context.fillStyle = '#ffffff';
	context.fillRect(0, 0, width, height);
	context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, width, height);
	bitmap.close();
	return canvas;
}

export async function cropPhoto(file: File, size: Size): Promise<string> {
	const canvas = await draw(file, (source) => {
		const scale = Math.max(size.width / source.width, size.height / source.height);
		const sw = size.width / scale;
		const sh = size.height / scale;
		return {
			sx: (source.width - sw) / 2,
			sy: (source.height - sh) / 2,
			sw,
			sh,
			width: size.width,
			height: size.height
		};
	});
	return canvas.toDataURL('image/jpeg', PHOTO_QUALITY);
}

export async function shrinkPhoto(file: File, maxSide: number): Promise<Blob> {
	const canvas = await draw(file, (source) => {
		const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
		return {
			sx: 0,
			sy: 0,
			sw: source.width,
			sh: source.height,
			width: Math.round(source.width * scale),
			height: Math.round(source.height * scale)
		};
	});
	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new Error('Could not process the image.'))),
			'image/jpeg',
			PHOTO_QUALITY
		);
	});
}