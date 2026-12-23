export interface ProfileFields {
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
}

export interface ProfileData extends ProfileFields {
	profilePicture: string | null;
	completed: boolean;
}
