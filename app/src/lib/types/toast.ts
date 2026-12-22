export type ToastTone = 'success' | 'info' | 'error';

export interface ToastMessage {
	text: string;
	tone: ToastTone;
}