import type { Attachment } from 'svelte/attachments';

export function autoGrow(lineHeight = 36): Attachment<HTMLTextAreaElement> {
	return (textarea) => {
		const resize = () => {
			textarea.style.height = '0';
			const lines = Math.max(1, Math.ceil(textarea.scrollHeight / lineHeight));
			textarea.style.height = `${lines * lineHeight}px`;
		};
		resize();

		const observer = new ResizeObserver(resize);
		observer.observe(textarea.parentElement ?? textarea);
		textarea.addEventListener('input', resize);
		return () => {
			observer.disconnect();
			textarea.removeEventListener('input', resize);
		};
	};
}