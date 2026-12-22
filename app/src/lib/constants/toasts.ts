import type { ToastMessage } from '#lib/types/toast.ts';

export const TOASTS = {
	recipeSaved: { text: 'Fork yeah!', tone: 'success' },
	photoDone: { text: 'Fresh out the oven. Give it a taste.', tone: 'success' },
	photoFailed: { text: 'That one came out burnt. Try a clearer pic?', tone: 'error' },
	variationAdded: { text: 'New twist, same base.', tone: 'success' },
	recipeDeleted: { text: 'Gone like the last slice.', tone: 'info' },
	variationDeleted: { text: 'Scraped off the plate.', tone: 'info' },
	posted: { text: 'Order up!', tone: 'success' },
	unposted: { text: 'Back on the back burner.', tone: 'info' },
	copied: { text: 'In the Forklore. Apron on.', tone: 'success' },
	liked: { text: 'Tasty pick.', tone: 'success' },
	starred: { text: 'Added to Flavourites.', tone: 'success' },
	unstarred: { text: 'Taken off the menu.', tone: 'info' },
	tryLaterAdded: { text: 'On the prep list.', tone: 'success' },
	tryLaterRemoved: { text: 'Off the prep list.', tone: 'info' },
	signedUp: { text: 'Welcome to the kitchen.', tone: 'success' },
	signedIn: { text: 'Yes, chef!', tone: 'success' },
	signedOut: { text: 'Kitchen’s closed. See you next meal.', tone: 'info' },
	saveFailed: { text: 'Something boiled over. Trying again.', tone: 'error' },
	offline: { text: 'Stove’s off. We’ll save when you’re back online.', tone: 'error' }
} as const satisfies Record<string, ToastMessage>;

export const LOADING_TEXT = {
	photo: 'Simmering on your photo…'
} as const;