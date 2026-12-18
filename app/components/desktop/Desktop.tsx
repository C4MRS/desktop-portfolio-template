"use client";

import { useCallback, useEffect, useState } from "react";
import type { MouseEvent } from "react";

import MobileNavigation from "./MobileNavigation";
import ApplicationLauncher from "./ApplicationLauncher";
import DesktopContextMenu from "./DesktopContextMenu";
import TopBar from "./TopBar";
import DesktopIcons from "./DesktopIcons";
import Dock from "./Dock";

import SkipToContent from "@/app/components/accessibility/SkipToContent";

import {
	APPLICATION_LAUNCH_EVENT,
	activateApplication,
} from "@/app/lib/applicationLauncher";
import { APPLICATION_REGISTRY } from "@/app/lib/applicationRegistry";
import { openFile } from "@/app/lib/fileOpening";
import { mockFileSystem } from "@/app/lib/filesystem/mockFileSystem";

import {
	isModifierPressed,
	isTextInputTarget,
} from "@/app/lib/desktop/desktopShortcuts";

import type { ApplicationLaunchRequest } from "@/app/types/application";
import type { DesktopSearchResult } from "@/app/lib/desktop/desktopSearch";

import { useWindowStore } from "@/app/stores/useWindowStore";

import WindowManager from "@/app/components/windows/WindowManager";
import SearchOverlay from "@/app/components/desktop/SearchOverlay";

function getParentDirectory(path: string): string {
	const lastSlash = path.lastIndexOf("/");

	if (lastSlash <= 0) {
		return "/";
	}

	return path.slice(0, lastSlash);
}

export default function Desktop() {
	const [searchOpen, setSearchOpen] = useState(false);
	const [launcherOpen, setLauncherOpen] = useState(false);

	const [contextMenuPosition, setContextMenuPosition] = useState<{
		x: number;
		y: number;
	} | null>(null);

	useEffect(() => {
		const handleApplicationLaunch = (event: Event) => {
			const customEvent = event as CustomEvent<ApplicationLaunchRequest>;
			const { appId, path } = customEvent.detail;
			const application = APPLICATION_REGISTRY[appId];

			if (!application) {
				return;
			}

			useWindowStore.getState().openWindow({
				appId,
				title: application.title,
				path,
			});
		};

		window.addEventListener(APPLICATION_LAUNCH_EVENT, handleApplicationLaunch);

		return () => {
			window.removeEventListener(
				APPLICATION_LAUNCH_EVENT,
				handleApplicationLaunch,
			);
		};
	}, []);

	const closeOverlays = useCallback(() => {
		setSearchOpen(false);
		setLauncherOpen(false);
		setContextMenuPosition(null);
	}, []);

	const openSearch = useCallback(() => {
		setContextMenuPosition(null);
		setLauncherOpen(false);
		setSearchOpen(true);
	}, []);

	const openLauncher = useCallback(() => {
		setContextMenuPosition(null);
		setSearchOpen(false);
		setLauncherOpen(true);
	}, []);

	const handleSearchResult = useCallback(
		async (result: DesktopSearchResult) => {
			closeOverlays();

			if (result.category === "application" && result.appId) {
				activateApplication(result.appId);
				return;
			}

			if (result.category === "project") {
				activateApplication("projects");
				return;
			}

			if (result.category !== "file" || !result.path || !result.file) {
				return;
			}

			try {
				const entry = await mockFileSystem.getEntry(result.path);

				if (entry.type === "directory") {
					activateApplication("files", entry.path);
					return;
				}

				const openResult = openFile(entry);

				if (!openResult.success) {
					activateApplication("files", getParentDirectory(entry.path));
				}
			} catch {
				activateApplication("files", getParentDirectory(result.path));
			}
		},
		[closeOverlays],
	);

	useEffect(() => {
		function handleGlobalKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				if (searchOpen || launcherOpen || contextMenuPosition) {
					event.preventDefault();
					closeOverlays();
				}

				return;
			}

			if (isTextInputTarget(event.target)) {
				return;
			}

			if (!isModifierPressed(event)) {
				return;
			}

			const key = event.key.toLowerCase();

			if (key === "t" && event.altKey) {
				event.preventDefault();
				closeOverlays();
				activateApplication("terminal");
				return;
			}

			if (key === "k" && !event.shiftKey) {
				event.preventDefault();
				openSearch();
				return;
			}

			if (key === "p" && event.shiftKey) {
				event.preventDefault();
				openLauncher();
				return;
			}

			if (key === "f" && event.shiftKey) {
				event.preventDefault();
				closeOverlays();
				activateApplication("files", "/home/visitor");
			}
		}

		window.addEventListener("keydown", handleGlobalKeyDown);

		return () => {
			window.removeEventListener("keydown", handleGlobalKeyDown);
		};
	}, [
		searchOpen,
		launcherOpen,
		contextMenuPosition,
		closeOverlays,
		openSearch,
		openLauncher,
	]);

	function handleDesktopContextMenu(event: MouseEvent<HTMLElement>) {
		const target = event.target;

		if (
			target instanceof HTMLElement &&
			target.closest(
				'button, a, input, textarea, select, [role="dialog"], nav, .window-surface, [role="button"]',
			)
		) {
			return;
		}

		event.preventDefault();

		setSearchOpen(false);
		setLauncherOpen(false);

		setContextMenuPosition({
			x: event.clientX,
			y: event.clientY,
		});
	}

	return (
		<main
			className="desktop-root relative h-screen w-screen overflow-hidden"
			onContextMenu={handleDesktopContextMenu}
			onClick={(event) => {
				if (
					event.target instanceof HTMLElement &&
					!event.target.closest('[role="menu"]')
				) {
					setContextMenuPosition(null);
				}
			}}
		>
			<SkipToContent />

			<TopBar />

			<div className="desktop-workspace h-[calc(100%-2.5rem)] overflow-auto pb-28">
				<DesktopIcons />
			</div>

			{/* Render the window manager only once. */}
			<WindowManager />

			{/* Render the dock only once. */}
			<Dock />

			<MobileNavigation />

			{/* Render the search overlay only once. */}
			<SearchOverlay
				open={searchOpen}
				onClose={closeOverlays}
				onSelect={handleSearchResult}
			/>

			<ApplicationLauncher
				open={launcherOpen}
				onClose={closeOverlays}
				onSelect={handleSearchResult}
			/>

			<DesktopContextMenu
				position={contextMenuPosition}
				onClose={() => setContextMenuPosition(null)}
				onSearch={openSearch}
				onLaunchApplications={openLauncher}
				onOpenFiles={() => {
					closeOverlays();
					activateApplication("files", "/home/visitor");
				}}
			/>
		</main>
	);
}
