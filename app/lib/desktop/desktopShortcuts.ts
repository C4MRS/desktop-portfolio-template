export function isTextInputTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) {
		return false;
	}

	return Boolean(
		target.closest(
			'input, textarea, select, [contenteditable="true"], [role="textbox"]',
		),
	);
}

export function isModifierPressed(event: KeyboardEvent): boolean {
	return event.metaKey || event.ctrlKey;
}
