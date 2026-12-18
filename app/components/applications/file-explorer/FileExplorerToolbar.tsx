"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import FileExplorerBreadcrumbs from "./FileExplorerBreadcrumbs";

interface FileExplorerToolbarProps {
	currentPath: string;
	canGoBack: boolean;
	canGoForward: boolean;
	onBack: () => void;
	onForward: () => void;
	onNavigate: (path: string) => void;
}

export default function FileExplorerToolbar({
	currentPath,
	canGoBack,
	canGoForward,
	onBack,
	onForward,
	onNavigate,
}: FileExplorerToolbarProps) {
	return (
		<header
			className="
			flex h-12 shrink-0 items-center gap-3
			border-b border-white/[0.08]
			bg-[var(--surface-muted)]
			px-4
		"
		>
			<div className="flex shrink-0 items-center gap-1">
				<button
					type="button"
					aria-label="Go back"
					title="Go back"
					disabled={!canGoBack}
					onClick={onBack}
					className="
						flex h-8 w-8 items-center justify-center
						rounded-lg text-[var(--muted)]
						transition-colors duration-150
						hover:bg-white/[0.06] hover:text-[var(--foreground)]
						focus-visible:outline-2 focus-visible:outline-[var(--accent)]
						disabled:cursor-not-allowed disabled:opacity-25
					"
				>
					<ChevronLeft size={19} strokeWidth={1.8} aria-hidden="true" />
				</button>

				<button
					type="button"
					aria-label="Go forward"
					title="Go forward"
					disabled={!canGoForward}
					onClick={onForward}
					className="
						flex h-8 w-8 items-center justify-center
						rounded-lg text-[var(--muted)]
						transition-colors duration-150
						hover:bg-white/[0.06] hover:text-[var(--foreground)]
						focus-visible:outline-2 focus-visible:outline-[var(--accent)]
						disabled:cursor-not-allowed disabled:opacity-25
					"
				>
					<ChevronRight size={19} strokeWidth={1.8} aria-hidden="true" />
				</button>
			</div>

			<div
				className="
				flex min-w-0 flex-1 items-center
				rounded-lg border border-[var(--window-border)]
				bg-transparent px-2 py-1
			"
			>
				<FileExplorerBreadcrumbs
					currentPath={currentPath}
					onNavigate={onNavigate}
				/>
			</div>
		</header>
	);
}
