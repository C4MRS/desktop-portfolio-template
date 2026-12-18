"use client";

import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
	"pdfjs-dist/build/pdf.worker.min.mjs",
	import.meta.url,
).toString();

interface PDFDocumentProps {
	source: string;
	pageNumber: number;
	scale: number;
	onLoadSuccess: (numPages: number) => void;
	onLoadError: () => void;
}

export default function PDFDocument({
	source,
	pageNumber,
	scale,
	onLoadSuccess,
	onLoadError,
}: PDFDocumentProps) {
	return (
		<Document
			file={source}
			onLoadSuccess={({ numPages }) => onLoadSuccess(numPages)}
			onLoadError={onLoadError}
			loading={
				<div role="status" className="py-12 text-center text-sm text-slate-400">
					Loading PDF...
				</div>
			}
			error={
				<div role="alert" className="py-12 text-center text-sm text-red-400">
					Unable to load PDF.
				</div>
			}
		>
			<Page
				pageNumber={pageNumber}
				scale={scale}
				renderTextLayer={false}
				renderAnnotationLayer={false}
				className="overflow-hidden rounded-md shadow-[0_16px_50px_rgba(0,0,0,0.35)]"
			/>
		</Document>
	);
}
