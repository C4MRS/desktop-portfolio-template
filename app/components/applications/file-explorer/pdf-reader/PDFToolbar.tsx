"use client";

import { ChevronLeft, ChevronRight, Minus, Plus, Download } from "lucide-react";

interface PDFToolbarProps {
	pageNumber: number;
	numPages: number;
	scale: number;
	downloadUrl?: string;
	onPreviousPage: () => void;
	onNextPage: () => void;
	onZoomOut: () => void;
	onZoomIn: () => void;
}

export default function PDFToolbar({
	pageNumber,
	numPages,
	scale,
	downloadUrl,
	onPreviousPage,
	onNextPage,
	onZoomOut,
	onZoomIn,
}: PDFToolbarProps) {
	return (
		<div
			role="toolbar"
			aria-label="PDF controls"
			className="
				flex min-h-12 shrink-0 flex-wrap items-center justify-between
				gap-2 border-b border-white/[0.08] bg-white/[0.035]
				px-3 py-2 backdrop-blur-xl sm:px-4
			"
		>
			<div className="flex items-center gap-1">
				<button
					type="button"
					aria-label="Previous page"
					disabled={numPages === 0 || pageNumber <= 1}
					onClick={onPreviousPage}
					className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-30"
				>
					<ChevronLeft size={20} aria-hidden="true" />
				</button>

				<button
					type="button"
					aria-label="Next page"
					disabled={numPages === 0 || pageNumber >= numPages}
					onClick={onNextPage}
					className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-30"
				>
					<ChevronRight size={20} aria-hidden="true" />
				</button>
			</div>

			<span
				className="whitespace-nowrap text-xs font-medium text-slate-300"
				aria-live="polite"
			>
				Page {numPages === 0 ? 0 : pageNumber} of {numPages}
			</span>

			<div className="flex items-center gap-1">
				<button
					type="button"
					aria-label="Zoom out"
					disabled={scale <= 0.5}
					onClick={onZoomOut}
					className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-30"
				>
					<Minus size={18} aria-hidden="true" />
				</button>

				<span className="w-12 text-center text-xs text-slate-300">
					{Math.round(scale * 100)}%
				</span>

				<button
					type="button"
					aria-label="Zoom in"
					disabled={scale >= 2}
					onClick={onZoomIn}
					className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-30"
				>
					<Plus size={18} aria-hidden="true" />
				</button>

				{downloadUrl && (
					<a
						href={downloadUrl}
						download
						aria-label="Download PDF"
						className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
					>
						<Download size={18} aria-hidden="true" />
					</a>
				)}
			</div>
		</div>
	);
}
