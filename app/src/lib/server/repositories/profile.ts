import { getCollections } from '#lib/server/db/collections.ts';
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
		profilePicture: user.profilePictureKey ?? null,
		completed: user.profileCompletedAt instanceof Date
	};
}

export async function isProfileComplete(userId: string): Promise<boolean> {
	const id = authorIdOf(userId);
	if (!id) return false;

	const { users } = await getCollections();
	const user = await users.findOne({ _id: id }, { projection: { profileCompletedAt: 1 } });
	return user?.profileCompletedAt instanceof Date;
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
