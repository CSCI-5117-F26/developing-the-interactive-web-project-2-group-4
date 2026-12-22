export interface ProfileFields {
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
}

export interface ProfileData extends ProfileFields {
	/** Browser URL for the saved profile photo. */
	profilePicture: string | null;
	completed: boolean;
}
