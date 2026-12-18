import type { ApplicationId } from "@/app/types/application";

interface ApplicationDefinition {
	id: ApplicationId;
	title: string;
}

export const APPLICATION_REGISTRY: Record<
	ApplicationId,
	ApplicationDefinition
> = {
	files: {
		id: "files",
		title: "Files",
	},

	terminal: {
		id: "terminal",
		title: "Terminal",
	},

	projects: {
		id: "projects",
		title: "Projects",
	},

	about: {
		id: "about",
		title: "About Me",
	},

	experience: {
		id: "experience",
		title: "Experience",
	},

	education: {
		id: "education",
		title: "Education",
	},

	skills: {
		id: "skills",
		title: "Skills",
	},

	contact: {
		id: "contact",
		title: "Contact",
	},

	resume: {
		id: "resume",
		title: "Resume.pdf",
	},

	settings: {
		id: "settings",
		title: "Settings",
	},

	pdf: {
		id: "pdf",
		title: "PDF Viewer",
	},
};
