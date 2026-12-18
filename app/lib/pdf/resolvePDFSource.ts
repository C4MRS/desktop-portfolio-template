import { portfolioConfig } from "@/app/lib/portfolioConfig";

export function resolvePDFSource(virtualPath: string): string | null {
	return virtualPath === "/home/visitor/documents/resume.pdf"
		? portfolioConfig.resumePath
		: null;
}
