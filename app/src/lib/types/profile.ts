export interface ProfileFields {
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
}

export interface ProfileData extends ProfileFields {
	/** Placeholder for now: profile picture upload is not implemented yet. */
	profilePicture: string | null;
	completed: boolean;
}
