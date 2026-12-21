import { getCollections } from '#lib/server/db/collections.ts';
import { imageSource } from '#lib/server/storage/images.ts';
import type { ProfileData, ProfileFields } from '#lib/types/profile.ts';
import { authorIdOf } from './ownership.ts';

export async function getProfile(userId: string): Promise<ProfileData | null> {
	const id = authorIdOf(userId);
	if (!id) return null;

	const { users } = await getCollections();
	const user = await users.findOne(
		{ _id: id },
		{
			projection: {
				email: 1,
				firstName: 1,
				lastName: 1,
				phone: 1,
				contactEmail: 1,
				profilePictureKey: 1,
				profileCompletedAt: 1
			}
		}
	);
	if (!user) return null;

	return {
		firstName: user.firstName ?? '',
		lastName: user.lastName ?? '',
		email: user.contactEmail ?? user.email ?? '',
		phone: user.phone ?? '',
		profilePicture: imageSource(user.profilePictureKey, '/api/profile/image'),
		completed: user.profileCompletedAt instanceof Date
	};
}

export async function getProfilePicture(userId: string): Promise<string | null> {
	const id = authorIdOf(userId);
	if (!id) return null;
	const { users } = await getCollections();
	const user = await users.findOne({ _id: id }, { projection: { profilePictureKey: 1 } });
	return user?.profilePictureKey ?? null;
}

export async function saveProfilePicture(userId: string, key: string): Promise<boolean> {
	const id = authorIdOf(userId);
	if (!id) return false;
	const { users } = await getCollections();
	const result = await users.updateOne({ _id: id }, { $set: { profilePictureKey: key } });
	return result.matchedCount === 1;
}

export async function saveProfile(userId: string, fields: ProfileFields): Promise<boolean> {
	const id = authorIdOf(userId);
	if (!id) return false;

	const { users } = await getCollections();
	const now = new Date();
	const result = await users.updateOne(
		{ _id: id },
		{
			$set: {
				firstName: fields.firstName,
				lastName: fields.lastName,
				phone: fields.phone,
				contactEmail: fields.email,
				// Keep the display name used across the app in sync with the profile.
				name: `${fields.firstName} ${fields.lastName}`
			},
			$min: { profileCompletedAt: now }
		}
	);
	return result.matchedCount === 1;
}
