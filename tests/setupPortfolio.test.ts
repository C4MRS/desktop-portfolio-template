// @vitest-environment node
import { spawnSync } from "node:child_process";
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { portfolioSchema } from "@/app/lib/portfolio/schema.mjs";

const previous = '{"existing":"content to preserve"}\n';
const answers = [
	"Júlia",
	"Developer",
	"I build apps.",
	"Milan",
	"alex@example.com",
	"",
	"",
	"alex",
	"CSS, TypeScript, CSS",
	"",
];

describe("portfolio setup", () => {
	let directory: string;
	let file: string;
	beforeEach(() => {
		// The disposable copy resolves Zod from the project's node_modules.
		directory = mkdtempSync(join(process.cwd(), ".setup-test-"));
		file = join(directory, "portfolio.json");
		for (const source of [
			"scripts/setup-portfolio.mjs",
			"scripts/portfolio-file.mjs",
			"scripts/validate-portfolio.mjs",
			"app/lib/portfolio/schema.mts",
		]) {
			const destination = join(directory, source);
			mkdirSync(dirname(destination), { recursive: true });
			copyFileSync(source, destination);
		}
		writeFileSync(file, previous);
	});
	afterEach(() => rmSync(directory, { recursive: true, force: true }));

	function run(input: string[]) {
		return spawnSync(process.execPath, ["scripts/setup-portfolio.mjs"], {
			cwd: directory,
			input: input.join("\n") + "\n",
			encoding: "utf8",
			timeout: 10000,
		});
	}

	it("writes a validated profile with a backup and no demo entries", () => {
		const result = run([...answers, "SAVE"]);
		expect(result.status, result.stderr).toBe(0);
		const profile = portfolioSchema.parse(
			JSON.parse(readFileSync(file, "utf8")),
		);
		expect(profile.profile.name).toBe("Júlia");
		expect(profile.github).toMatchObject({
			loadProjects: true,
			username: "alex",
		});
		expect(profile.skills.map((s) => s.name)).toEqual(["CSS", "TypeScript"]);
		expect(profile.resumePath).toBeNull();
		expect(profile.projects).toEqual([]);
		expect(profile.education).toEqual([]);
		expect(profile.experience).toEqual([]);
		const backups = join(directory, ".portfolio-backups");
		const copies = readdirSync(backups);
		expect(copies).toHaveLength(1);
		expect(readFileSync(join(backups, copies[0]), "utf8")).toBe(previous);
	});

	it("accepts a profile without accounts, contacts or documents", () => {
		const result = run([...answers.slice(0, 3), ...Array(7).fill(""), "SAVE"]);
		expect(result.status, result.stderr).toBe(0);
		expect(JSON.parse(readFileSync(file, "utf8"))).toMatchObject({
			contact: {},
			github: { loadProjects: false, username: "" },
			resumePath: null,
		});
		const check = spawnSync(
			process.execPath,
			["scripts/validate-portfolio.mjs"],
			{ cwd: directory, encoding: "utf8" },
		);
		expect(check.status, check.stderr).toBe(0);
	});

	it("leaves the file untouched when cancelled or interrupted", () => {
		expect(run([...answers, ""]).status).toBe(0);
		expect(run(answers.slice(0, 3)).status).toBe(1);
		expect(readFileSync(file, "utf8")).toBe(previous);
		expect(readdirSync(directory)).not.toContain(".portfolio-backups");
	});

	it("rejects an invalid profile or missing asset before writing", () => {
		const invalid = [...answers];
		invalid[4] = "invalid";
		expect(run([...invalid, "SAVE"]).stderr).toContain("contact.email");
		const missing = [...answers];
		missing[9] = "/documents/missing.pdf";
		expect(run([...missing, "SAVE"]).stderr).toContain(
			"public/documents/missing.pdf",
		);
		expect(readFileSync(file, "utf8")).toBe(previous);
		expect(readdirSync(directory)).not.toContain(".portfolio-backups");
	});
});
