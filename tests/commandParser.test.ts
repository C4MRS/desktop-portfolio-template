import { describe, expect, it } from "vitest";

import { parseCommand } from "@/app/lib/terminal/commandParser";

describe("Terminal command parser", () => {
	it("parses a command without arguments", () => {
		expect(parseCommand("pwd")).toEqual({
			name: "pwd",
			args: [],
		});
	});

	it("normalizes command names", () => {
		expect(parseCommand("HELP")).toEqual({
			name: "help",
			args: [],
		});
	});

	it("parses multiple arguments", () => {
		expect(parseCommand("ls documents projects")).toEqual({
			name: "ls",
			args: ["documents", "projects"],
		});
	});

	it("supports double-quoted arguments", () => {
		expect(parseCommand('cat "my notes.txt"')).toEqual({
			name: "cat",
			args: ["my notes.txt"],
		});
	});

	it("supports single-quoted arguments", () => {
		expect(parseCommand("cat 'my notes.txt'")).toEqual({
			name: "cat",
			args: ["my notes.txt"],
		});
	});

	it("supports escaped spaces", () => {
		expect(parseCommand("cat my\\ notes.txt")).toEqual({
			name: "cat",
			args: ["my notes.txt"],
		});
	});

	it("returns null for an empty command", () => {
		expect(parseCommand("   ")).toBeNull();
	});

	it("rejects unclosed quotes", () => {
		expect(() => parseCommand('cat "notes.txt')).toThrow(
			"Unclosed quote in command.",
		);
	});
});
