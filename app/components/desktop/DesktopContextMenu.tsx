"use client";

import { Folder, RefreshCw, Search, SquareArrowOutUpRight } from "lucide-react";

interface DesktopContextMenuProps {
	position: { x: number; y: number } | null;
	onClose: () => void;
	onSearch: () => void;
	onLaunchApplications: () => void;
	onOpenFiles: () => void;
}

export default function DesktopContextMenu({
	position,
	onClose,
	onSearch,
	onLaunchApplications,
	onOpenFiles,
}: DesktopContextMenuProps) {
	if (!position) {
		return null;
	}

	const menuStyle = {
		left: Math.min(position.x, window.innerWidth - 224),
		top: Math.min(position.y, window.innerHeight - 190),
	};

	return (
		<>
			<button
				type="button"
				aria-label="Close desktop context menu"
				className="fixed inset-0 z-[80] cursor-default"
				onClick={onClose}
				onContextMenu={(event) => {
					event.preventDefault();
					onClose();
				}}
			/>

			<div
				role="menu"
				aria-label="Desktop actions"
				style={menuStyle}
				className="fixed z-[81] w-56 rounded-xl border border-[var(--accent)]/30 bg-[var(--surface)] p-1.5 shadow-2xl backdrop-blur-xl"
			>
				<button
					type="button"
					role="menuitem"
					onClick={onSearch}
					className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-white/10"
				>
					<Search size={16} className="text-[var(--accent)]" />
					Search
					<span className="ml-auto text-xs text-[var(--muted)]">⌘ K</span>
				</button>

				<button
					type="button"
					role="menuitem"
					onClick={onLaunchApplications}
					className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-white/10"
				>
					<SquareArrowOutUpRight size={16} className="text-[var(--accent)]" />
					Application launcher
				</button>

				<button
					type="button"
					role="menuitem"
					onClick={onOpenFiles}
					className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-white/10"
				>
					<Folder size={16} className="text-[var(--accent)]" />
					Open Files
				</button>

				<div className="my-1 border-t border-[var(--window-border)]" />

				<button
					type="button"
					role="menuitem"
					onClick={() => {
						onClose();
						window.location.reload();
					}}
					className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] transition-colors hover:bg-white/10"
				>
					<RefreshCw size={16} className="text-[var(--muted)]" />
					Refresh desktop
				</button>
			</div>
		</>
	);
}
