"use client";

import { useState } from "react";
import { FileWarning } from "lucide-react";

import { resolvePDFSource } from "@/app/lib/pdf/resolvePDFSource";

import PDFToolbar from "./PDFToolbar";
import PDFDocument from "./PDFDocument";

interface PDFReaderProps {
	filePath?: string;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 2;
const SCALE_STEP = 0.25;

export default function PDFReader({ filePath }: PDFReaderProps) {
	const [pageNumber, setPageNumber] = useState(1);
	const [numPages, setNumPages] = useState(0);
	const [scale, setScale] = useState(1);
	const [hasError, setHasError] = useState(false);

	const source = filePath ? resolvePDFSource(filePath) : null;

	function handleLoadSuccess(totalPages: number) {
		setNumPages(totalPages);
		setPageNumber(1);
		setHasError(false);
	}

	function handleLoadError() {
		setHasError(true);
		setNumPages(0);
	}

	function goToPreviousPage() {
		setPageNumber((current) => Math.max(1, current - 1));
	}

	function goToNextPage() {
		setPageNumber((current) => Math.min(numPages, current + 1));
	}

	function zoomOut() {
		setScale((current) => Math.max(MIN_SCALE, current - SCALE_STEP));
	}

	function zoomIn() {
		setScale((current) => Math.min(MAX_SCALE, current + SCALE_STEP));
	}

	if (!source) {
		return (
			<div
				role="alert"
				className="flex h-full flex-col items-center justify-center gap-3 bg-slate-950/30 p-6 text-center"
			>
				<FileWarning
					size={32}
					strokeWidth={1.5}
					aria-hidden="true"
					className="text-red-400"
				/>
				<h2 className="text-sm font-semibold text-white">PDF unavailable</h2>
				<p className="text-xs text-slate-400">
					The requested PDF document could not be found.
				</p>
			</div>
		);
	}

	return (
		<div className="flex h-full w-full min-w-0 flex-col bg-slate-950/30 text-white">
			<PDFToolbar
				pageNumber={pageNumber}
				numPages={numPages}
				scale={scale}
				downloadUrl={source}
				onPreviousPage={goToPreviousPage}
				onNextPage={goToNextPage}
				onZoomOut={zoomOut}
				onZoomIn={zoomIn}
			/>

			<main
				aria-label="PDF document"
				className="
					min-h-0 min-w-0 flex-1 overflow-auto
					bg-gradient-to-br from-white/[0.035]
					via-transparent to-slate-950/20
					p-2 sm:p-4 md:p-6
				"
			>
				{hasError ? (
					<div
						role="alert"
						className="flex h-full flex-col items-center justify-center gap-2 text-center"
					>
						<FileWarning
							size={28}
							aria-hidden="true"
							className="text-red-400"
						/>
						<p className="text-sm text-red-300">Unable to load PDF.</p>
						<a
							href={source}
							download
							className="mt-2 text-sm text-[var(--accent)] underline underline-offset-4"
						>
							Download PDF
						</a>
					</div>
				) : (
					<div className="pdf-document-container flex min-w-0 justify-center">
						<PDFDocument
							source={source}
							pageNumber={pageNumber}
							scale={scale}
							onLoadSuccess={handleLoadSuccess}
							onLoadError={handleLoadError}
						/>
					</div>
				)}
			</main>
		</div>
	);
}
