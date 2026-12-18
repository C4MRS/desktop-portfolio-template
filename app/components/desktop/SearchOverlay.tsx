"use client";

import { useEffect, useMemo, useState } from "react";
import {
	ArrowDown,
	ArrowUp,
	File,
	Folder,
	FolderGit2,
	Search,
	SquareArrowOutUpRight,
} from "lucide-react";

import {
	filterDesktopSearchResults,
	getDesktopSearchResults,
	type DesktopSearchResult,
} from "@/app/lib/desktop/desktopSearch";

interface SearchOverlayProps {
	open: boolean;
	onClose: () => void;
	onSelect: (result: DesktopSearchResult) => void;
	mode?: "all" | "applications";
}

export default function SearchOverlay({
	open,
	onClose,
	onSelect,
	mode = "all",
}: SearchOverlayProps) {
	const [query, setQuery] = useState("");
	const [results, setResults] = useState<DesktopSearchResult[]>([]);
	const [selectedIndex, setSelectedIndex] = useState(0);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		if (!open) return;

		let cancelled = false;

		async function loadResults() {
			setIsLoading(true);

			try {
				const searchResults = await getDesktopSearchResults();

				if (!cancelled) {
					setResults(searchResults);
				}
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		}

		void loadResults();

		return () => {
			cancelled = true;
		};
	}, [open]);

	const filteredResults = useMemo(() => {
		const matches = filterDesktopSearchResults(results, query);

		return mode === "applications"
			? matches.filter((result) => result.category === "application")
			: matches;
	}, [results, query, mode]);

	// Keep the selected result within the current result range.
	const activeIndex = Math.min(
		selectedIndex,
		Math.max(filteredResults.length - 1, 0),
	);

	useEffect(() => {
		if (!open) return;

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				event.preventDefault();
				onClose();
				return;
			}

			if (event.key === "ArrowDown") {
				event.preventDefault();
				setSelectedIndex((current) =>
					Math.min(current + 1, filteredResults.length - 1),
				);
				return;
			}

			if (event.key === "ArrowUp") {
				event.preventDefault();
				setSelectedIndex((current) => Math.max(0, current - 1));
				return;
			}

			if (event.key === "Enter") {
				event.preventDefault();

				const selectedResult = filteredResults[activeIndex];

				if (selectedResult) {
					onSelect(selectedResult);
				}
			}
		}

		window.addEventListener("keydown", handleKeyDown);

		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [open, filteredResults, activeIndex, onClose, onSelect]);

	if (!open) return null;

	return (
		<div
			className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/45 px-4 pt-[12vh] backdrop-blur-sm"
			onMouseDown={(event) => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}
		>
			<section
				role="dialog"
				aria-modal="true"
				aria-label={
					mode === "applications" ? "Application launcher" : "Desktop search"
				}
				className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface)] shadow-2xl"
			>
				<div className="flex items-center gap-3 border-b border-[var(--window-border)] px-5">
					<Search
						size={21}
						className="shrink-0 text-[var(--accent)]"
						aria-hidden="true"
					/>

					<input
						autoFocus
						type="search"
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setSelectedIndex(0);
						}}
						placeholder={
							mode === "applications"
								? "Search applications..."
								: "Search applications, projects and files..."
						}
						aria-label="Search"
						className="h-16 min-w-0 flex-1 bg-transparent text-base text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
					/>

					<kbd className="rounded-md border border-[var(--window-border)] px-2 py-1 text-xs text-[var(--muted)]">
						ESC
					</kbd>
				</div>

				<div className="max-h-[min(60vh,520px)] overflow-y-auto p-2">
					{isLoading ? (
						<p
							role="status"
							className="px-4 py-8 text-center text-sm text-[var(--muted)]"
						>
							Searching...
						</p>
					) : filteredResults.length === 0 ? (
						<p className="px-4 py-8 text-center text-sm text-[var(--muted)]">
							No results found.
						</p>
					) : (
						<ul aria-label="Search results" className="space-y-1">
							{filteredResults.map((result, index) => {
								const Icon =
									result.category === "application"
										? SquareArrowOutUpRight
										: result.category === "project"
											? FolderGit2
											: result.file?.type === "directory"
												? Folder
												: File;

								return (
									<li key={result.id}>
										<button
											type="button"
											onMouseEnter={() => setSelectedIndex(index)}
											onClick={() => onSelect(result)}
											aria-current={activeIndex === index ? "true" : undefined}
											className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
												activeIndex === index
													? "bg-[color-mix(in_srgb,var(--accent)_16%,transparent)]"
													: "hover:bg-white/[0.06]"
											}`}
										>
											<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/25 bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]">
												<Icon
													size={19}
													className="text-[var(--accent)]"
													aria-hidden="true"
												/>
											</span>

											<span className="min-w-0 flex-1">
												<span className="block truncate text-sm font-medium text-[var(--foreground)]">
													{result.title}
												</span>
												<span className="block truncate text-xs text-[var(--muted)]">
													{result.description}
												</span>
											</span>

											<span className="shrink-0 text-[10px] uppercase tracking-wide text-[var(--muted)]">
												{result.category}
											</span>
										</button>
									</li>
								);
							})}
						</ul>
					)}
				</div>

				<footer className="flex items-center justify-between border-t border-[var(--window-border)] px-4 py-3 text-xs text-[var(--muted)]">
					<span className="flex items-center gap-3">
						<span className="inline-flex items-center gap-1">
							<ArrowUp size={13} />
							<ArrowDown size={13} />
							Navigate
						</span>
						<span>↵ Open</span>
					</span>
					<span>{filteredResults.length} results</span>
				</footer>
			</section>
		</div>
	);
}
