import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";

import useMediaQuery from "@/app/hooks/useMediaQuery";

function MediaQueryProbe({ query }: { query: string }) {
	const matches = useMediaQuery(query);

	return <output>{matches ? "matched" : "not matched"}</output>;
}

describe("useMediaQuery", () => {
	it("reads the initial media query value", () => {
		window.matchMedia = vi.fn().mockImplementation(() => ({
			matches: true,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}));

		render(<MediaQueryProbe query="(max-width: 767px)" />);

		expect(screen.getByText("matched")).toBeInTheDocument();
	});

	it("updates when the media query changes", () => {
		let listener: (() => void) | undefined;

		const mediaQuery = {
			matches: false,
			addEventListener: vi.fn((_event: string, callback: () => void) => {
				listener = callback;
			}),
			removeEventListener: vi.fn(),
		};

		window.matchMedia = vi.fn().mockReturnValue(mediaQuery);

		render(<MediaQueryProbe query="(max-width: 767px)" />);

		expect(screen.getByText("not matched")).toBeInTheDocument();

		act(() => {
			mediaQuery.matches = true;
			listener?.();
		});

		expect(screen.getByText("matched")).toBeInTheDocument();
	});
});
