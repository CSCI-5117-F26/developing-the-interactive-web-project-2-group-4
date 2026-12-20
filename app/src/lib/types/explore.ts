import type { Course } from './recipe.ts';

/** A posted recipe as other users see it on the Explore page. No author details. */
export interface ExploreCard {
	id: string;
	title: string;
	cuisine: string;
	course: Course;
	durationMinutes: number | null;
	image: string | null;
	likes: number;
	liked: boolean;
	/** The viewer posted it. Only this flag is sent, never who the author is. */
	own: boolean;
}

export interface LikeState {
	liked: boolean;
	likes: number;
}
