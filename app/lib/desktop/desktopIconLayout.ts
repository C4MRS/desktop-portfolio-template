export interface DesktopIconPosition {
	x: number;
	y: number;
}

export type DesktopIconPositions = Record<string, DesktopIconPosition>;

export const DESKTOP_ICON_POSITIONS_KEY = "portfolio-os:desktop-icon-positions";

const ICON_COLUMN_GAP = 112;
const ICON_ROW_GAP = 112;
const ICONS_PER_COLUMN = 5;
const INITIAL_OFFSET = 24;

export function createDefaultDesktopIconPositions(
	ids: string[],
): DesktopIconPositions {
	return Object.fromEntries(
		ids.map((id, index) => [
			id,
			{
				x:
					INITIAL_OFFSET +
					Math.floor(index / ICONS_PER_COLUMN) * ICON_COLUMN_GAP,
				y: INITIAL_OFFSET + (index % ICONS_PER_COLUMN) * ICON_ROW_GAP,
			},
		]),
	);
}

export function mergeDesktopIconPositions(
	ids: string[],
	savedPositions: unknown,
): DesktopIconPositions {
	const defaults = createDefaultDesktopIconPositions(ids);

	if (
		!savedPositions ||
		typeof savedPositions !== "object" ||
		Array.isArray(savedPositions)
	) {
		return defaults;
	}

	const saved = savedPositions as Record<string, unknown>;

	for (const id of ids) {
		const position = saved[id];

		if (!position || typeof position !== "object" || Array.isArray(position)) {
			continue;
		}

		const candidate = position as Record<string, unknown>;

		if (
			typeof candidate.x === "number" &&
			Number.isFinite(candidate.x) &&
			typeof candidate.y === "number" &&
			Number.isFinite(candidate.y)
		) {
			defaults[id] = {
				x: Math.max(0, candidate.x),
				y: Math.max(0, candidate.y),
			};
		}
	}

	return defaults;
}

export function readDesktopIconPositions(
	ids: string[],
	storage: Pick<Storage, "getItem">,
): DesktopIconPositions {
	try {
		const stored = storage.getItem(DESKTOP_ICON_POSITIONS_KEY);

		if (!stored) {
			return createDefaultDesktopIconPositions(ids);
		}

		return mergeDesktopIconPositions(ids, JSON.parse(stored));
	} catch {
		return createDefaultDesktopIconPositions(ids);
	}
}

export function writeDesktopIconPositions(
	positions: DesktopIconPositions,
	storage: Pick<Storage, "setItem">,
): void {
	try {
		storage.setItem(DESKTOP_ICON_POSITIONS_KEY, JSON.stringify(positions));
	} catch {
		// Keep the current desktop layout if storage is unavailable.
	}
}
