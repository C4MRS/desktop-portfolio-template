import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import PDFToolbar from "@/app/components/applications/file-explorer/pdf-reader/PDFToolbar";

describe("PDFToolbar", () => {
	const defaultProps = {
		pageNumber: 1,
		numPages: 5,
		scale: 1,
		onPreviousPage: vi.fn(),
		onNextPage: vi.fn(),
		onZoomOut: vi.fn(),
		onZoomIn: vi.fn(),
	};

	it("renders accessible PDF controls", () => {
		render(<PDFToolbar {...defaultProps} />);

		expect(
			screen.getByRole("toolbar", { name: "PDF controls" }),
		).toBeInTheDocument();

		expect(
			screen.getByRole("button", { name: "Next page" }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
	});

	it("calls the page navigation callbacks", () => {
		const onNextPage = vi.fn();

		render(<PDFToolbar {...defaultProps} onNextPage={onNextPage} />);

		fireEvent.click(screen.getByRole("button", { name: "Next page" }));

		expect(onNextPage).toHaveBeenCalledTimes(1);
	});

	it("provides a download link when a source is available", () => {
		render(
			<PDFToolbar {...defaultProps} downloadUrl="/documents/resume.pdf" />,
		);

		const downloadLink = screen.getByRole("link", {
			name: "Download PDF",
		});

		expect(downloadLink).toHaveAttribute("href", "/documents/resume.pdf");
		expect(downloadLink).toHaveAttribute("download");
	});

	it("does not render a download link without a source", () => {
		render(<PDFToolbar {...defaultProps} />);

		expect(
			screen.queryByRole("link", { name: "Download PDF" }),
		).not.toBeInTheDocument();
	});

	it("disables previous page on the first page", () => {
		render(<PDFToolbar {...defaultProps} />);

		expect(
			screen.getByRole("button", { name: "Previous page" }),
		).toBeDisabled();
	});
});
