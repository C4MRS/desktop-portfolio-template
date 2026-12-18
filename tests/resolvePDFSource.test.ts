import { describe, expect, it } from "vitest";

import { portfolioConfig } from "@/app/lib/portfolioConfig";
import { resolvePDFSource } from "@/app/lib/pdf/resolvePDFSource";

describe("resolvePDFSource", () => {
	it("resolves a known virtual PDF path", () => {
		expect(resolvePDFSource("/home/visitor/documents/resume.pdf")).toBe(
			portfolioConfig.resumePath,
		);
	});

	it("returns null for an unknown PDF path", () => {
		expect(resolvePDFSource("/home/visitor/documents/missing.pdf")).toBeNull();
	});

	it("returns null for an empty path", () => {
		expect(resolvePDFSource("")).toBeNull();
	});
});
