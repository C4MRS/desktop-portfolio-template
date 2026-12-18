"use client";

import { useRef, useState } from "react";
import {
	BriefcaseBusiness,
	Code2,
	File,
	FileText,
	Folder,
	FolderGit2,
	GraduationCap,
	Mail,
	User,
} from "lucide-react";

import {
	PORTFOLIO_PROJECT_MIME_TYPE,
	PORTFOLIO_APPLICATION_MIME_TYPE,
} from "@/app/lib/filesystem/types";
import type { FileExplorerItem } from "./types";

interface FileExplorerGridProps {
	items: FileExplorerItem[];
	onOpenDirectory: (path: string) => void;
	onOpenFile?: (item: FileExplorerItem) => void;
}

export default function FileExplorerGrid({
	items,
	onOpenDirectory,
	onOpenFile,
}: FileExplorerGridProps) {
	const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
	const suppressDoubleClickRef = useRef(false);

	function handleOpen(item: FileExplorerItem) {
		setSelectedItemId(item.id);

		if (item.type === "directory") {
			onOpenDirectory(item.path);
			return;
		}

		onOpenFile?.(item);
	}

	function handleClick(
		event: React.MouseEvent<HTMLButtonElement>,
		item: FileExplorerItem,
	) {
		if (event.detail > 1) {
			suppressDoubleClickRef.current = true;
			return;
		}

		handleOpen(item);
	}

	function handleDoubleClick(item: FileExplorerItem) {
		if (suppressDoubleClickRef.current) {
			suppressDoubleClickRef.current = false;
			return;
		}

		// Supports standalone double-click events, including integration tests.
		handleOpen(item);
	}

	if (items.length === 0) {
		return (
			<div className="flex h-full flex-col items-center justify-center gap-3 text-center">
				<div className="flex h-14 w-14 items-center justify-center">
					<Folder
						size={27}
						strokeWidth={1.4}
						aria-hidden="true"
						className="text-[var(--folder-color,var(--accent))]"
					/>
				</div>

				<p className="text-[13px] text-[var(--muted)]">This folder is empty.</p>
			</div>
		);
	}

	return (
		<div
			role="group"
			aria-label="Directory contents"
			className="
				grid auto-rows-min
				grid-cols-[repeat(auto-fill,minmax(min(105px,100%),1fr))]
				gap-2 sm:gap-3
			"
		>
			{items.map((item) => {
				const isSelected = selectedItemId === item.id;
				const isDirectory = item.type === "directory";

				const isProjectShortcut =
					!isDirectory && item.mimeType === PORTFOLIO_PROJECT_MIME_TYPE;

				const isApplicationShortcut =
					!isDirectory && item.mimeType === PORTFOLIO_APPLICATION_MIME_TYPE;

				const isPDF =
					!isDirectory &&
					(item.mimeType === "application/pdf" ||
						item.name.toLowerCase().endsWith(".pdf"));

				const applicationShortcutIcons: Record<string, typeof Folder> = {
					"Open in About Me": User,
					"Open in Experience": BriefcaseBusiness,
					"Open in Education": GraduationCap,
					"Open in Skills": Code2,
					"Open in Contact": Mail,
				};

				const Icon = isDirectory
					? Folder
					: isProjectShortcut
						? FolderGit2
						: isApplicationShortcut
							? (applicationShortcutIcons[item.name] ?? File)
							: isPDF
								? FileText
								: File;

				const iconClassName =
					isDirectory || isProjectShortcut || isApplicationShortcut
						? "text-[var(--folder-color,var(--accent))]"
						: isPDF
							? "text-red-400"
							: "text-[var(--foreground)]/80";
				return (
					<button
						key={item.id}
						type="button"
						aria-label={item.name}
						aria-pressed={isSelected}
						onClick={(event) => handleClick(event, item)}
						onDoubleClick={() => handleDoubleClick(item)}
						onFocus={() => setSelectedItemId(item.id)}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								handleOpen(item);
							}
						}}
						className={[
							"flex min-h-28 min-w-0 flex-col items-center justify-start gap-2.5",
							"rounded-xl bg-transparent p-3 text-center",
							"transition-colors duration-150 hover:bg-[var(--surface-raised)]",
							"focus-visible:outline-2 focus-visible:outline-offset-2",
							"focus-visible:outline-[var(--accent)]",
							isSelected
								? "ring-1 ring-inset ring-[var(--accent)]/50"
								: "ring-1 ring-inset ring-transparent",
						].join(" ")}
					>
						<div className="flex h-12 w-12 shrink-0 items-center justify-center">
							<Icon
								size={34}
								strokeWidth={1.5}
								aria-hidden="true"
								className={iconClassName}
							/>
						</div>

						<span className="w-full break-words text-[12px] leading-4 text-[var(--foreground)]">
							{item.name}
						</span>
					</button>
				);
			})}
		</div>
	);
}
