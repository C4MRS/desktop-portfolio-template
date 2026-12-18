"use client";

import { Maximize2, Minus, X } from "lucide-react";

interface WindowTitleBarProps {
	title: string;
	isMaximized: boolean;
	usesFolderAppearance?: boolean;
	onClose: () => void;
	onMinimize: () => void;
	onMaximize: () => void;
}

export default function WindowTitleBar({
	title,
	isMaximized,
	usesFolderAppearance = true,
	onClose,
	onMinimize,
	onMaximize,
}: WindowTitleBarProps) {
	const controlClassName = [
		"group/control flex h-4 w-4 shrink-0 cursor-pointer",
		"items-center justify-center rounded-full",
		"transition-all duration-150 hover:brightness-110",
		"focus-visible:outline-2 focus-visible:outline-offset-2",
		"focus-visible:outline-[var(--accent)]",
	].join(" ");

	return (
		<div
			className={[
				"window-drag-handle group/titlebar relative flex h-11 shrink-0 items-center",
				"border-b border-[var(--window-border)] px-3 sm:px-4",
				"backdrop-blur-2xl",
				isMaximized ? "cursor-default" : "cursor-move",
				usesFolderAppearance
					? "folder-appearance-titlebar"
					: "bg-[var(--surface-muted)]",
			].join(" ")}
		>
			<div className="window-controls relative z-10 flex items-center gap-1.5">
				<button
					type="button"
					aria-label={`Close ${title}`}
					title="Close"
					onClick={onClose}
					className={`${controlClassName} border border-red-700/40 bg-[#ff5f57]`}
				>
					<X
						size={8}
						strokeWidth={2.5}
						aria-hidden="true"
						className="text-red-950 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover/control:opacity-100 sm:group-hover/titlebar:opacity-100"
					/>
				</button>

				<button
					type="button"
					aria-label={`Minimize ${title}`}
					title="Minimize"
					onClick={onMinimize}
					className={`${controlClassName} border border-yellow-700/40 bg-[#febc2e]`}
				>
					<Minus
						size={8}
						strokeWidth={2.5}
						aria-hidden="true"
						className="text-yellow-950 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover/control:opacity-100 sm:group-hover/titlebar:opacity-100"
					/>
				</button>

				<button
					type="button"
					aria-label={`${isMaximized ? "Restore" : "Maximize"} ${title}`}
					title={isMaximized ? "Restore" : "Maximize"}
					onClick={onMaximize}
					className={`${controlClassName} border border-green-700/40 bg-[#28c840]`}
				>
					<Maximize2
						size={8}
						strokeWidth={2.5}
						aria-hidden="true"
						className="text-green-950 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover/control:opacity-100 sm:group-hover/titlebar:opacity-100"
					/>
				</button>
			</div>

			<div className="pointer-events-none absolute inset-x-24 flex justify-center">
				<span className="max-w-full truncate text-[13px] font-medium tracking-wide text-[var(--foreground)]/75">
					{title}
				</span>
			</div>

			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--window-border)] to-transparent"
			/>
		</div>
	);
}
