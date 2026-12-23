import type { Course } from './recipe.ts';

export interface ExploreCard {
	id: string;
	title: string;
	cuisine: string;
	course: Course;
	durationMinutes: number | null;
	image: string | null;
	likes: number;
	liked: boolean;
	own: boolean;
}

export interface LikeState {
	liked: boolean;
	likes: number;
}
