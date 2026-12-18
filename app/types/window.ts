import type { ApplicationId } from "./application";

export type WindowId = string;

export interface WindowPosition {
	x: number;
	y: number;
}

export interface WindowSize {
	width: number;
	height: number;
}

export interface DesktopWindow {
	id: WindowId;
	appId: ApplicationId;
	title: string;

	position: WindowPosition;
	size: WindowSize;

	isMinimized: boolean;
	isMaximized: boolean;

	zIndex: number;

	path?: string;
}
