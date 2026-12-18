import { describe, expect, it } from "vitest";

import {
	getParentPath,
	normalizePath,
	resolvePath,
} from "@/app/lib/filesystem/path";

import { FileSystemError } from "@/app/lib/filesystem/types";

describe("Filesystem paths", () => {
	describe("normalizePath", () => {
		it("normalizes absolute paths", () => {
			expect(normalizePath("/home/visitor/./documents/../projects")).toBe(
				"/home/visitor/projects",
			);
		});

		it("removes repeated slashes", () => {
			expect(normalizePath("/home//visitor///documents")).toBe(
				"/home/visitor/documents",
			);
		});

		it("normalizes the filesystem root", () => {
			expect(normalizePath("/")).toBe("/");
			expect(normalizePath("/../../")).toBe("/");
		});

		it("rejects relative paths", () => {
			expect(() => normalizePath("home/visitor")).toThrow(FileSystemError);
		});
	});

	describe("resolvePath", () => {
		it("resolves relative paths", () => {
			expect(resolvePath("../documents", "/home/visitor/projects")).toBe(
				"/home/visitor/documents",
			);
		});

		it("resolves absolute paths", () => {
			expect(
				resolvePath("/home/visitor/documents", "/home/visitor/projects"),
			).toBe("/home/visitor/documents");
		});

		it("does not navigate above the filesystem root", () => {
			expect(resolvePath("../../../../", "/home/visitor")).toBe("/");
		});

		it("rejects empty paths", () => {
			expect(() => resolvePath("", "/home/visitor")).toThrow(
				"The path cannot be empty.",
			);
		});

		it("rejects whitespace-only paths", () => {
			expect(() => resolvePath("   ", "/home/visitor")).toThrow(
				"The path cannot be empty.",
			);
		});
	});

	describe("getParentPath", () => {
		it("returns the parent directory", () => {
			expect(getParentPath("/home/visitor/documents")).toBe("/home/visitor");
		});

		it("keeps the root directory unchanged", () => {
			expect(getParentPath("/")).toBe("/");
		});

		it("returns root for a top-level directory", () => {
			expect(getParentPath("/home")).toBe("/");
		});
	});
});
