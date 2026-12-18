import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { fireEvent, render, screen } from "@testing-library/react";

import DesktopIcons from "@/app/components/desktop/DesktopIcons";
import { launchApplication } from "@/app/lib/applicationLauncher";

const { mockDragPosition } = vi.hoisted(() => ({
	mockDragPosition: {
		x: 800,
		y: 600,
	},
}));

vi.mock("@/app/lib/portfolioConfig", () => ({
	portfolioConfig: { resumePath: "/documents/resume.pdf" },
}));

vi.mock("react-rnd", () => ({
	Rnd: ({
		children,
		position,
		onDrag,
		onDragStop,
	}: {
		children: ReactNode;
		position: { x: number; y: number };
		onDrag?: (event: unknown, data: { x: number; y: number }) => void;
		onDragStop?: (event: unknown, data: { x: number; y: number }) => void;
	}) => (
		<div
			data-testid="desktop-icon-container"
			data-x={position.x}
			data-y={position.y}
			onPointerUp={() => {
				const finalPosition = {
					x: mockDragPosition.x,
					y: mockDragPosition.y,
				};

				onDrag?.({}, finalPosition);
				onDragStop?.({}, finalPosition);
			}}
		>
			{children}
		</div>
	),
}));

vi.mock("@/app/lib/applicationLauncher", () => ({
	launchApplication: vi.fn(),
}));

describe("DesktopIcons", () => {
	beforeEach(() => {
		window.localStorage.clear();

		mockDragPosition.x = 800;
		mockDragPosition.y = 600;
	});

	it("renders the desktop icons", () => {
		render(<DesktopIcons />);

		expect(
			screen.getByRole("button", { name: "Projects" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "About Me" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Experience" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Education" }),
		).toBeInTheDocument();

		expect(screen.getByRole("button", { name: "Contact" })).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Resume.pdf" }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Skills" })).toBeInTheDocument();
	});

	it("does not render a Terminal icon on the desktop", () => {
		render(<DesktopIcons />);

		expect(
			screen.queryByRole("button", { name: "Terminal" }),
		).not.toBeInTheDocument();
	});

	it("selects an icon when clicked", () => {
		render(<DesktopIcons />);

		const projects = screen.getByRole("button", {
			name: "Projects",
		});

		fireEvent.click(projects);

		expect(projects).toHaveAttribute("aria-pressed", "true");
	});

	it("deselects the previous icon when another is selected", () => {
		render(<DesktopIcons />);

		const projects = screen.getByRole("button", {
			name: "Projects",
		});

		const about = screen.getByRole("button", {
			name: "About Me",
		});

		fireEvent.click(projects);
		fireEvent.click(about);

		expect(projects).toHaveAttribute("aria-pressed", "false");
		expect(about).toHaveAttribute("aria-pressed", "true");
	});

	it("persists an icon position after dragging to a free space", () => {
		mockDragPosition.x = 800;
		mockDragPosition.y = 600;

		render(<DesktopIcons />);

		const containers = screen.getAllByTestId("desktop-icon-container");

		fireEvent.pointerUp(containers[0]);

		const savedPositions = JSON.parse(
			window.localStorage.getItem("portfolio-os:desktop-icon-positions") ??
				"{}",
		);

		expect(savedPositions.projects).toEqual({
			x: 800,
			y: 600,
		});
	});

	it("rejects an overlapping position and preserves the previous position", () => {
		mockDragPosition.x = 24;
		mockDragPosition.y = 136;

		render(<DesktopIcons />);

		const containers = screen.getAllByTestId("desktop-icon-container");

		const projectsContainer = containers[0];

		expect(projectsContainer).toHaveAttribute("data-x", "24");
		expect(projectsContainer).toHaveAttribute("data-y", "24");

		fireEvent.pointerUp(projectsContainer);

		const storedPositions = window.localStorage.getItem(
			"portfolio-os:desktop-icon-positions",
		);

		// An invalid drop must not persist a new position.
		expect(storedPositions).toBeNull();

		// The icon must retain its original position.
		expect(projectsContainer).toHaveAttribute("data-x", "24");
		expect(projectsContainer).toHaveAttribute("data-y", "24");
	});

	it("restores saved icon positions on mount", () => {
		window.localStorage.setItem(
			"portfolio-os:desktop-icon-positions",
			JSON.stringify({
				projects: { x: 240, y: 160 },
			}),
		);

		render(<DesktopIcons />);

		const projects = screen.getByRole("button", {
			name: "Projects",
		});

		const container = projects.parentElement;

		expect(container).toHaveAttribute("data-x", "240");
		expect(container).toHaveAttribute("data-y", "160");
	});
	it("opens the Skills application when the desktop icon is double-clicked", () => {
		render(<DesktopIcons />);

		const skills = screen.getByRole("button", {
			name: "Skills",
		});

		fireEvent.doubleClick(skills);

		expect(launchApplication).toHaveBeenCalledWith({
			appId: "skills",
			path: "/home/visitor/skills",
		});
	});
});
