"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Rnd } from "react-rnd";

import {
	BriefcaseBusiness,
	Code2,
	FileText,
	Folder,
	GraduationCap,
	Mail,
	User,
} from "lucide-react";

import type { KeyboardEvent } from "react";

import type { ApplicationId } from "@/app/types/application";

import { portfolioConfig } from "@/app/lib/portfolioConfig";
import { launchApplication } from "@/app/lib/applicationLauncher";

import {
	createDefaultDesktopIconPositions,
	readDesktopIconPositions,
	writeDesktopIconPositions,
	type DesktopIconPositions,
} from "@/app/lib/desktop/desktopIconLayout";

interface DesktopItem {
	id: string;
	name: string;
	icon: typeof Folder;
	appId: ApplicationId;
	path?: string;
	type: "folder" | "application" | "pdf";
}

interface IconPosition {
	x: number;
	y: number;
}

const desktopItems: DesktopItem[] = [
	{
		id: "projects",
		name: "Projects",
		icon: Folder,
		appId: "projects",
		path: "/home/visitor/projects",
		type: "folder",
	},
	{
		id: "about",
		name: "About Me",
		icon: User,
		appId: "about",
		type: "application",
	},
	{
		id: "experience",
		name: "Experience",
		icon: BriefcaseBusiness,
		appId: "experience",
		type: "application",
	},
	{
		id: "education",
		name: "Education",
		icon: GraduationCap,
		appId: "education",
		type: "application",
	},
	{
		id: "skills",
		name: "Skills",
		icon: Code2,
		appId: "skills",
		path: "/home/visitor/skills",
		type: "application",
	},
	{
		id: "contact",
		name: "Contact",
		icon: Mail,
		appId: "contact",
		type: "application",
	},
];

if (portfolioConfig.resumePath) {
	desktopItems.push({
		id: "resume",
		name: "Resume.pdf",
		icon: FileText,
		appId: "pdf",
		path: "/home/visitor/documents/resume.pdf",
		type: "pdf",
	});
}

const desktopItemIds = desktopItems.map((item) => item.id);

const defaultPositions = createDefaultDesktopIconPositions(desktopItemIds);

const DEFAULT_POSITIONS_SNAPSHOT = JSON.stringify(defaultPositions);
const STORAGE_EVENT = "portfolio-os:desktop-icon-positions";

const ICON_WIDTH = 96;
const ICON_HEIGHT = 104;
const GRID_SIZE = 8;

function getPositionsSnapshot(): string {
	if (typeof window === "undefined") {
		return DEFAULT_POSITIONS_SNAPSHOT;
	}

	try {
		return JSON.stringify(
			readDesktopIconPositions(desktopItemIds, window.localStorage),
		);
	} catch {
		return DEFAULT_POSITIONS_SNAPSHOT;
	}
}

function subscribeToPositions(callback: () => void): () => void {
	window.addEventListener("storage", callback);
	window.addEventListener(STORAGE_EVENT, callback);

	return () => {
		window.removeEventListener("storage", callback);
		window.removeEventListener(STORAGE_EVENT, callback);
	};
}

function notifyPositionChange(): void {
	window.dispatchEvent(new Event(STORAGE_EVENT));
}

function persistPositions(positions: DesktopIconPositions): void {
	writeDesktopIconPositions(positions, window.localStorage);
	notifyPositionChange();
}

function hasCollision(
	currentId: string,
	position: IconPosition,
	positions: DesktopIconPositions,
): boolean {
	return desktopItemIds.some((id) => {
		if (id === currentId) {
			return false;
		}

		const other = positions[id] ?? defaultPositions[id];

		return (
			position.x < other.x + ICON_WIDTH &&
			position.x + ICON_WIDTH > other.x &&
			position.y < other.y + ICON_HEIGHT &&
			position.y + ICON_HEIGHT > other.y
		);
	});
}

function findFreePosition(
	id: string,
	target: IconPosition,
	positions: DesktopIconPositions,
): IconPosition {
	const maxX = Math.max(0, window.innerWidth - ICON_WIDTH);
	const maxY = Math.max(0, window.innerHeight - ICON_HEIGHT);

	let bestPosition: IconPosition | null = null;
	let bestDistance = Number.POSITIVE_INFINITY;

	for (let y = 0; y <= maxY; y += GRID_SIZE) {
		for (let x = 0; x <= maxX; x += GRID_SIZE) {
			const candidate = { x, y };

			if (hasCollision(id, candidate, positions)) {
				continue;
			}

			const distance = Math.pow(x - target.x, 2) + Math.pow(y - target.y, 2);

			if (distance < bestDistance) {
				bestDistance = distance;
				bestPosition = candidate;
			}
		}
	}

	return bestPosition ?? defaultPositions[id];
}

function normalizePositions(
	positions: DesktopIconPositions,
): DesktopIconPositions {
	const normalized: DesktopIconPositions = {};

	for (const id of desktopItemIds) {
		const desired = positions[id] ?? defaultPositions[id];

		normalized[id] = hasCollision(id, desired, normalized)
			? findFreePosition(id, desired, normalized)
			: desired;
	}

	return normalized;
}

export default function DesktopIcons() {
	const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

	const positionsSnapshot = useSyncExternalStore(
		subscribeToPositions,
		getPositionsSnapshot,
		() => DEFAULT_POSITIONS_SNAPSHOT,
	);

	const positions = useMemo(() => {
		try {
			return normalizePositions(
				JSON.parse(positionsSnapshot) as DesktopIconPositions,
			);
		} catch {
			return defaultPositions;
		}
	}, [positionsSnapshot]);

	function handleDragStop(id: string, position: IconPosition) {
		const currentPositions = positions;

		if (hasCollision(id, position, currentPositions)) {
			return;
		}

		const updatedPositions: DesktopIconPositions = {
			...currentPositions,
			[id]: position,
		};

		persistPositions(updatedPositions);
	}

	function openDesktopItem(item: DesktopItem) {
		launchApplication({
			appId: item.appId,
			path: item.path,
		});
	}

	function handleKeyDown(
		event: KeyboardEvent<HTMLDivElement>,
		item: DesktopItem,
	) {
		if (event.key === "Enter") {
			event.preventDefault();
			openDesktopItem(item);
		}

		if (event.key === " ") {
			event.preventDefault();
			setSelectedIcon(item.id);
		}
	}

	return (
		<div
			className="relative min-h-full w-full"
			onClick={() => setSelectedIcon(null)}
			aria-label="Desktop icons"
		>
			{desktopItems.map((item) => {
				const Icon = item.icon;
				const isSelected = selectedIcon === item.id;
				const isPDF = item.type === "pdf";

				const position = positions[item.id] ?? defaultPositions[item.id];

				return (
					<Rnd
						key={item.id}
						position={position}
						size={{
							width: ICON_WIDTH,
							height: ICON_HEIGHT,
						}}
						minWidth={ICON_WIDTH}
						maxWidth={ICON_WIDTH}
						minHeight={ICON_HEIGHT}
						maxHeight={ICON_HEIGHT}
						bounds="parent"
						dragGrid={[GRID_SIZE, GRID_SIZE]}
						enableResizing={false}
						dragHandleClassName={`desktop-icon-${item.id}`}
						onDragStop={(_event, data) => {
							handleDragStop(item.id, {
								x: data.x,
								y: data.y,
							});
						}}
					>
						<div
							role="button"
							tabIndex={0}
							aria-label={item.name}
							aria-pressed={isSelected}
							onClick={(event) => {
								event.stopPropagation();
								setSelectedIcon(item.id);
							}}
							onDoubleClick={(event) => {
								event.stopPropagation();
								openDesktopItem(item);
							}}
							onKeyDown={(event) => {
								handleKeyDown(event, item);
							}}
							className={`
								desktop-icon-${item.id}
								flex h-full w-full cursor-grab
								select-none flex-col items-center
								justify-center gap-2 rounded-xl
								border p-3 text-white
								transition-colors duration-150
								active:cursor-grabbing
								focus-visible:outline-2
								focus-visible:outline-offset-2
								${isSelected ? "bg-white/20 shadow-lg" : "border-transparent hover:bg-white/10"}
							`}
							style={{
								borderColor: isSelected
									? "color-mix(in srgb, var(--accent) 55%, transparent)"
									: "transparent",
								outlineColor: "var(--accent)",
							}}
						>
							<Icon
								size={36}
								strokeWidth={1.4}
								style={{
									color: isPDF ? "#f87171" : "var(--accent)",
								}}
								aria-hidden="true"
							/>

							<span className="pointer-events-none text-center text-xs text-white">
								{item.name}
							</span>
						</div>
					</Rnd>
				);
			})}
		</div>
	);
}
