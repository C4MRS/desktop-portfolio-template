import { describe, expect, it } from "vitest";

import { portfolioSchema } from "@/app/lib/portfolio/schema.mjs";
import config from "@/portfolio.json";

const github = { loadProjects: false, username: "", excludedRepositories: [] };
const minimal = {
	schemaVersion: 1,
	profile: { name: "Alex", role: "Developer", bio: "I build apps." },
	contact: {},
	resumePath: "/documents/cv.pdf",
	github,
	skills: [],
	experience: [],
	education: [],
	projects: [],
};

describe("portfolio.json", () => {
	it("matches the schema without modifying the submitted data", () => {
		expect(portfolioSchema.parse(config)).toEqual(config);
	});

	it("accepts empty sections and an optional GitHub account", () => {
		expect(portfolioSchema.parse(minimal)).toEqual(minimal);
	});

	it("accepts a GitHub account, exclusions and a local avatar", () => {
		expect(
			portfolioSchema.safeParse({
				...minimal,
				profile: { ...minimal.profile, avatarUrl: "/images/avatar.jpg" },
				github: {
					loadProjects: true,
					username: "my-account",
					excludedRepositories: ["demo"],
				},
			}).success,
		).toBe(true);
	});

	it("accepts partial appearance settings without inserting defaults", () => {
		const data = {
			...minimal,
			appearance: { folderOpacity: 0.08, animationsEnabled: false },
		};
		expect(portfolioSchema.parse(data)).toEqual(data);
	});

	it.each([
		[{ appearance: { theme: "system" } }, "appearance.theme"],
		[{ appearance: { wallpaper: "url(test)" } }, "appearance.wallpaper"],
		[{ appearance: { accentColor: "#fff" } }, "appearance.accentColor"],
		[{ appearance: { folderOpacity: 0.07 } }, "appearance.folderOpacity"],
		[{ appearance: { folderOpacity: 0.51 } }, "appearance.folderOpacity"],
		[{ schemaVersion: 2 }, "schemaVersion"],
		[{ profile: { ...minimal.profile, name: " " } }, "profile.name"],
		[{ contact: { email: "broken" } }, "contact.email"],
		[{ contact: { websiteUrl: "javascript:alert(1)" } }, "contact.websiteUrl"],
		[{ github: { ...github, loadProjects: true } }, "github.username"],
		[{ github: { ...github, username: "bad/name" } }, "github.username"],
		[{ resumePath: "/../resume.pdf" }, "resumePath"],
		[{ resumePath: "//example.com/file.pdf" }, "resumePath"],
		[{ resumePath: "/docs/file.txt" }, "resumePath"],
		[
			{
				projects: [
					{ id: "a/b", name: "App", description: "An app", technologies: [] },
				],
			},
			"projects.0.id",
		],
	] as const)("identifies the invalid field in %j", (change, path) => {
		const result = portfolioSchema.safeParse({ ...minimal, ...change });
		expect(result.error?.issues.map((issue) => issue.path.join("."))).toContain(
			path,
		);
	});

	it("rejects duplicate IDs in a section", () => {
		const skill = { id: "ts", name: "TypeScript", category: "Languages" };
		const result = portfolioSchema.safeParse({
			...minimal,
			skills: [skill, skill],
		});
		expect(result.error?.issues[0].path).toEqual(["skills", 1, "id"]);
	});

	it("rejects misspelled keys instead of silently ignoring them", () => {
		expect(
			portfolioSchema.safeParse({ ...minimal, resumPath: "/cv.pdf" }).success,
		).toBe(false);
	});
});
