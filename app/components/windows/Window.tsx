"use client";

import dynamic from "next/dynamic";
import { Rnd } from "react-rnd";

import type { DesktopWindow } from "@/app/types/window";

import useIsTouchDevice from "@/app/hooks/useIsTouchDevice";

import { useWindowStore } from "@/app/stores/useWindowStore";
import useMediaQuery from "@/app/hooks/useMediaQuery";

import FileExplorer from "@/app/components/applications/file-explorer/FileExplorer";
import Terminal from "@/app/components/applications/terminal/Terminal";

import AboutMe from "@/app/components/applications/about/AboutMe";
import ProjectsViewer from "@/app/components/applications/projects/ProjectViewer";
import Experience from "@/app/components/applications/experience/Experience";
import Education from "@/app/components/applications/education/Education";
import Contact from "@/app/components/applications/contact/Contact";
import Settings from "@/app/components/applications/settings/Settings";
import Skills from "@/app/components/applications/skills/Skills";

import WindowTitleBar from "./WindowTitleBar";

const PDFReader = dynamic(
	() =>
		import("@/app/components/applications/file-explorer/pdf-reader/PDFReader"),
	{
		ssr: false,
		loading: () => (
			<div
				role="status"
				className="flex h-full items-center justify-center p-4 text-sm text-[var(--muted)]"
			>
				Loading PDF Viewer...
			</div>
		),
	},
);

interface WindowProps {
	window: DesktopWindow;
}

function WindowContent({ window }: WindowProps) {
	switch (window.appId) {
		case "pdf":
			return <PDFReader key={window.path ?? ""} filePath={window.path} />;
		case "files":
			return <FileExplorer initialPath={window.path} />;
		case "terminal":
			return <Terminal />;
		case "projects":
			return (
				<ProjectsViewer
					key={window.path ?? "all-projects"}
					initialProjectPath={window.path}
				/>
			);
		case "about":
			return <AboutMe />;
		case "experience":
			return <Experience />;
		case "education":
			return <Education />;
		case "skills":
			return <Skills />;
		case "contact":
			return <Contact />;
		case "settings":
			return <Settings />;
		default:
			return (
				<div className="flex h-full items-center justify-center p-6 text-sm text-[var(--muted)]">
					{window.title}
				</div>
			);
	}
}

export default function Window({ window }: WindowProps) {
	const isTouchDevice = useIsTouchDevice();
	const closeWindow = useWindowStore((state) => state.closeWindow);
	const focusWindow = useWindowStore((state) => state.focusWindow);
	const activeWindowId = useWindowStore((state) => state.activeWindowId);

	const updateWindowPosition = useWindowStore(
		(state) => state.updateWindowPosition,
	);

	const updateWindowSize = useWindowStore((state) => state.updateWindowSize);
	const minimizeWindow = useWindowStore((state) => state.minimizeWindow);

	const toggleMaximizeWindow = useWindowStore(
		(state) => state.toggleMaximizeWindow,
	);

	const isMobile = useMediaQuery("(max-width: 767px)");
	const isActive = activeWindowId === window.id;

	if (window.isMinimized) {
		return null;
	}

	const isFullscreen = isMobile || window.isMaximized;

	const windowAppearance = [
		"window-surface folder-appearance-window relative flex h-full w-full flex-col overflow-hidden",
		"border text-[var(--foreground)]",
		isFullscreen ? "rounded-none" : "rounded-2xl",
		isActive ? "border-[var(--accent)]/30" : "border-[var(--window-border)]",
	].join(" ");

	return (
		<Rnd
			className={
				isMobile
					? "mobile-window-shell pointer-events-auto"
					: "pointer-events-auto"
			}
			position={isFullscreen ? { x: 0, y: 0 } : window.position}
			size={isFullscreen ? { width: "100%", height: "100%" } : window.size}
			minWidth={isMobile ? 0 : 320}
			minHeight={isMobile ? 0 : 240}
			bounds="parent"
			dragHandleClassName="window-drag-handle"
			cancel=".window-controls, button, a, input, textarea, select"
			disableDragging={isTouchDevice || isMobile || window.isMaximized}
			enableResizing={!isTouchDevice && !isMobile && !window.isMaximized}
			style={{ zIndex: window.zIndex }}
			onMouseDown={() => focusWindow(window.id)}
			onTouchStart={() => focusWindow(window.id)}
			onDrag={(_event, data) => {
				if (isMobile) return;

				updateWindowPosition(window.id, {
					x: data.x,
					y: data.y,
				});
			}}
			onDragStop={(_event, data) => {
				if (isMobile) return;

				updateWindowPosition(window.id, {
					x: data.x,
					y: data.y,
				});
			}}
			onResizeStop={(_event, _direction, element, _delta, position) => {
				if (isMobile) return;

				updateWindowSize(window.id, {
					width: element.offsetWidth,
					height: element.offsetHeight,
				});

				updateWindowPosition(window.id, position);
			}}
		>
			<div
				role="dialog"
				aria-label={`${window.title} window`}
				aria-modal={isMobile ? true : undefined}
				className={windowAppearance}
			>
				<WindowTitleBar
					title={window.title}
					isMaximized={isFullscreen}
					usesFolderAppearance
					onClose={() => closeWindow(window.id)}
					onMinimize={() => minimizeWindow(window.id)}
					onMaximize={() => {
						if (!isMobile) toggleMaximizeWindow(window.id);
					}}
				/>

				<div className="window-content min-h-0 flex-1 overflow-hidden">
					<WindowContent window={window} />
				</div>

				{!isFullscreen && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/[0.04]"
					/>
				)}
			</div>
		</Rnd>
	);
}
