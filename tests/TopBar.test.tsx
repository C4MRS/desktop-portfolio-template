import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import TopBar from "@/app/components/desktop/TopBar";

describe("TopBar", () => {
	it("renders the PortfolioOS brand", () => {
		render(<TopBar />);

		expect(screen.getByText("PortfolioOS")).toBeInTheDocument();
	});

	it("keeps the system panel closed initially", () => {
		render(<TopBar />);

		expect(
			screen.queryByRole("region", {
				name: "System information",
			}),
		).not.toBeInTheDocument();
	});

	it("opens and closes the system panel on button click", () => {
		render(<TopBar />);

		const menuButton = screen.getByRole("button", {
			name: /open system menu/i,
		});

		fireEvent.click(menuButton);

		expect(
			screen.getByRole("region", {
				name: /system information/i,
			}),
		).toBeInTheDocument();

		expect(menuButton).toHaveAttribute("aria-expanded", "true");

		fireEvent.click(menuButton);

		expect(
			screen.queryByRole("region", {
				name: "System information",
			}),
		).not.toBeInTheDocument();

		expect(menuButton).toHaveAttribute("aria-expanded", "false");
	});

	it("closes the system panel when Escape is pressed", () => {
		render(<TopBar />);

		const menuButton = screen.getByRole("button", {
			name: /open system menu/i,
		});

		fireEvent.click(menuButton);

		expect(
			screen.getByRole("region", {
				name: /system information/i,
			}),
		).toBeInTheDocument();

		fireEvent.keyDown(document, {
			key: "Escape",
		});

		expect(
			screen.queryByRole("region", {
				name: "System information",
			}),
		).not.toBeInTheDocument();
	});

	it("closes the system panel when clicking outside", () => {
		render(
			<div>
				<TopBar />
				<button type="button">Outside element</button>
			</div>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: /open system menu/i,
			}),
		);

		expect(
			screen.getByRole("region", {
				name: /system information/i,
			}),
		).toBeInTheDocument();

		fireEvent.pointerDown(
			screen.getByRole("button", {
				name: /outside element/i,
			}),
		);

		expect(
			screen.queryByRole("region", {
				name: /system information/i,
			}),
		).not.toBeInTheDocument();
	});
});
