import * as v from 'valibot';

const requiredText = (max: number, message: string) =>
	v.pipe(v.string(), v.trim(), v.minLength(1, message), v.maxLength(max));

export const ProfileSchema = v.strictObject({
	firstName: requiredText(60, 'Enter your first name.'),
	lastName: requiredText(60, 'Enter your last name.'),
	email: v.pipe(
		v.string(),
		v.trim(),
		v.toLowerCase(),
		v.minLength(1, 'Enter your email address.'),
		v.maxLength(254),
		v.email('Enter a valid email address.')
	),
	phone: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'Enter your phone number.'),
		v.maxLength(25),
		v.regex(/^\+?[\d\s().-]+$/, 'Enter a valid phone number.'),
		v.check(
			(value) => value.replace(/\D/g, '').length >= 7 && value.replace(/\D/g, '').length <= 15,
			'Enter a valid phone number.'
		)
	)
});
