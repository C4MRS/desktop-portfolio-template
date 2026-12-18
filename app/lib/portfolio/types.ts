import type { PortfolioConfig } from "./schema.mjs";

export type PortfolioProfile = PortfolioConfig["profile"];
export type PortfolioSkill = PortfolioConfig["skills"][number];
export type PortfolioProject = PortfolioConfig["projects"][number];
export type PortfolioExperience = PortfolioConfig["experience"][number];
export type PortfolioEducation = PortfolioConfig["education"][number];
export type PortfolioContact = PortfolioConfig["contact"] & {
	githubUrl?: string;
};

export type PortfolioData = Pick<
	PortfolioConfig,
	"profile" | "skills" | "projects" | "experience" | "education"
> & {
	contact: PortfolioContact;
};
