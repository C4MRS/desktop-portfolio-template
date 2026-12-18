import { z } from "zod";

const text = z.string().regex(/\S/, "Must not be blank");
const publicPath = z.string().refine(
	(path) =>
		path.startsWith("/") &&
		!/[\\?#%]/.test(path) &&
		path
			.slice(1)
			.split("/")
			.every((part) => part.trim() && part !== "." && part !== ".."),
	"Use a path under public/, starting with a single slash",
);
const image = z.union([publicPath, z.httpUrl()]);

function uniqueIds<T extends { id: string }>(
	items: T[],
	context: z.RefinementCtx,
) {
	const seen = new Set<string>();
	items.forEach(({ id }, index) => {
		if (seen.has(id)) {
			context.addIssue({
				code: "custom",
				path: [index, "id"],
				message: "ID must be unique within this section",
			});
		}
		seen.add(id);
	});
}

const skill = z.strictObject({
	id: text,
	name: text,
	category: text,
});

const experience = z.strictObject({
	id: text,
	role: text,
	company: text,
	location: text.optional(),
	startDate: text,
	endDate: text.optional(),
	description: text,
	technologies: z.array(text).optional(),
});

const education = z.strictObject({
	id: text,
	institution: text,
	degree: text,
	field: text.optional(),
	startDate: text,
	endDate: text.optional(),
	description: text.optional(),
});

const project = z.strictObject({
	// The ID is also the directory name in the desktop file system.
	id: z
		.string()
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a slug such as my-project"),
	name: text,
	description: text,
	longDescription: text.optional(),
	technologies: z.array(text),
	repositoryUrl: z.httpUrl().optional(),
	liveUrl: z.httpUrl().optional(),
	imageUrl: image.optional(),
	featured: z.boolean().optional(),
	stars: z.int().nonnegative().optional(),
});

const github = z
	.strictObject({
		loadProjects: z.boolean(),
		username: z
			.string()
			.max(39)
			.regex(
				/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/i,
				"Use a GitHub username without @ or a URL",
			),
		excludedRepositories: z.array(text),
	})
	.refine(
		({ loadProjects, username }) => !loadProjects || username.length > 0,
		{
			path: ["username"],
			message: "A username is required to load projects from GitHub",
		},
	);

const color = z.enum([
	"slate",
	"blue",
	"violet",
	"emerald",
	"rose",
	"amber",
	"black",
	"white",
]);

const appearance = z.strictObject({
	theme: z.enum(["dark", "light"]).optional(),
	accentColor: color.optional(),
	textColor: color.or(z.literal("auto")).optional(),
	wallpaper: z.enum(["aurora", "midnight", "sunset", "minimal"]).optional(),
	animationsEnabled: z.boolean().optional(),
	folderColor: color.or(z.literal("accent")).optional(),
	folderOpacity: z.number().min(0.08).max(0.5).optional(),
});

export const portfolioSchema = z.strictObject({
	schemaVersion: z
		.number()
		.refine((value) => value === 1, "Expected schema version 1"),
	profile: z.strictObject({
		name: text,
		role: text,
		bio: text,
		location: text.optional(),
		avatarUrl: image.optional(),
	}),
	contact: z.strictObject({
		email: z.email().optional(),
		linkedinUrl: z.httpUrl().optional(),
		websiteUrl: z.httpUrl().optional(),
	}),
	resumePath: publicPath.regex(/\.pdf$/i, "Expected a PDF file").nullable(),
	github,
	appearance: appearance.optional(),
	skills: z.array(skill).superRefine(uniqueIds),
	experience: z.array(experience).superRefine(uniqueIds),
	education: z.array(education).superRefine(uniqueIds),
	projects: z.array(project).superRefine(uniqueIds),
});

export type PortfolioConfig = z.input<typeof portfolioSchema>;
