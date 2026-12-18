"use client";

import { useEffect, useState } from "react";

import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";
import {
	FileSystemError,
	type FileSystem,
	type FileSystemEntry,
} from "@/app/lib/filesystem/types";
import { openFile } from "@/app/lib/fileOpening";

import FileExplorerGrid from "./FileExplorerGrid";
import FileExplorerSidebar from "./FileExplorerSidebar";
import FileExplorerToolbar from "./FileExplorerToolbar";

export type FileExplorerStatus = "ready" | "loading" | "error";

interface FileExplorerProps {
	initialPath?: string;
	filesystem?: FileSystem;
}

export default function FileExplorer({
	initialPath = "/home/visitor",
	filesystem = mockFileSystem,
}: FileExplorerProps) {
	const [history, setHistory] = useState(() => [
		filesystem.resolvePath(initialPath, "/home/visitor"),
	]);
	const [historyIndex, setHistoryIndex] = useState(0);
	const [items, setItems] = useState<FileSystemEntry[]>([]);
	const [status, setStatus] = useState<FileExplorerStatus>("loading");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [fileError, setFileError] = useState<string | null>(null);

	const currentPath = history[historyIndex];
	const canGoBack = historyIndex > 0;
	const canGoForward = historyIndex < history.length - 1;

	useEffect(() => {
		let cancelled = false;

		async function loadDirectory() {
			setStatus("loading");
			setErrorMessage(null);

			try {
				const directoryItems = await filesystem.readDirectory(currentPath);
				if (cancelled) return;

				setItems(directoryItems);
				setStatus("ready");
			} catch (error) {
				if (cancelled) return;

				setErrorMessage(
					error instanceof FileSystemError
						? error.message
						: "Unable to load this directory.",
				);
				setStatus("error");
			}
		}

		void loadDirectory();

		return () => {
			cancelled = true;
		};
	}, [currentPath, filesystem]);

	function navigateTo(path: string) {
		try {
			const resolvedPath = filesystem.resolvePath(path, currentPath);
			if (resolvedPath === currentPath) return;

			const updatedHistory = [
				...history.slice(0, historyIndex + 1),
				resolvedPath,
			];

			setHistory(updatedHistory);
			setHistoryIndex(updatedHistory.length - 1);
			setFileError(null);
		} catch (error) {
			setFileError(error instanceof Error ? error.message : "Invalid path.");
		}
	}

	function goBack() {
		if (!canGoBack) return;
		setHistoryIndex((previous) => previous - 1);
		setFileError(null);
	}

	function goForward() {
		if (!canGoForward) return;
		setHistoryIndex((previous) => previous + 1);
		setFileError(null);
	}

	async function handleOpenFile(file: FileSystemEntry) {
		setFileError(null);

		try {
			const entry = await filesystem.getEntry(file.path);
			const result = openFile(entry);

			if (!result.success) setFileError(result.message);
		} catch (error) {
			setFileError(
				error instanceof FileSystemError
					? error.message
					: "Unable to open this file.",
			);
		}
	}

	function renderDirectoryContent() {
		if (status === "loading") {
			return (
				<div
					role="status"
					aria-label="Loading directory"
					className="flex h-full flex-col items-center justify-center gap-3"
				>
					<div
						aria-hidden="true"
						className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[var(--accent)]"
					/>
					<p className="text-sm text-[var(--muted)]">Loading directory...</p>
				</div>
			);
		}

		if (status === "error") {
			return (
				<div
					role="alert"
					className="flex h-full flex-col items-center justify-center gap-2 text-center"
				>
					<h2 className="text-sm font-medium text-red-400">
						Unable to open directory
					</h2>
					<p className="text-xs text-[var(--muted)]">
						{errorMessage ?? "Unable to load this directory."}
					</p>
				</div>
			);
		}

		return (
			<FileExplorerGrid
				key={currentPath}
				items={items}
				onOpenDirectory={navigateTo}
				onOpenFile={(file) => void handleOpenFile(file)}
			/>
		);
	}

	return (
		<div className="flex h-full w-full min-w-0 flex-col bg-slate-950/30 text-white backdrop-blur-xl">
			<FileExplorerToolbar
				currentPath={currentPath}
				canGoBack={canGoBack}
				canGoForward={canGoForward}
				onBack={goBack}
				onForward={goForward}
				onNavigate={navigateTo}
			/>

			<div className="flex min-h-0 min-w-0 flex-1">
				<FileExplorerSidebar
					currentPath={currentPath}
					onNavigate={navigateTo}
				/>

				<main
					aria-label="Directory contents"
					aria-busy={status === "loading"}
					className="
						min-w-0 flex-1 overflow-auto
						bg-gradient-to-br from-white/[0.035]
						via-transparent to-slate-950/10
						p-3 sm:p-4 md:p-5
					"
				>
					{fileError && (
						<div
							role="alert"
							className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
						>
							{fileError}
						</div>
					)}
					{renderDirectoryContent()}
				</main>
			</div>
		</div>
	);
}
