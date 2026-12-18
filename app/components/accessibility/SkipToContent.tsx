"use client";

export default function SkipToContent() {
	return (
		<a
			href="#main-content"
			className="
				skip-to-content
				fixed top-2 left-2 z-[100]
				-translate-y-20 rounded-lg
				bg-[var(--accent-strong)] px-4 py-3
				font-medium text-white shadow-lg
				transition-transform
				focus:translate-y-0
				focus-visible:outline-2 focus-visible:outline-offset-2
				focus-visible:outline-white
			"
		>
			Skip to main content
		</a>
	);
}
