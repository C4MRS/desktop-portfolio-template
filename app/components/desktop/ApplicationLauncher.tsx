"use client";

import SearchOverlay from "@/app/components/desktop/SearchOverlay";
import type { DesktopSearchResult } from "@/app/lib/desktop/desktopSearch";

interface ApplicationLauncherProps {
	open: boolean;
	onClose: () => void;
	onSelect: (result: DesktopSearchResult) => void;
}

export default function ApplicationLauncher({
	open,
	onClose,
	onSelect,
}: ApplicationLauncherProps) {
	return (
		<SearchOverlay
			open={open}
			onClose={onClose}
			onSelect={onSelect}
			mode="applications"
		/>
	);
}
