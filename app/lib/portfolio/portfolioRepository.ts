import {
	getPortfolioProjects,
	getRepositoryLanguages,
	type GitHubRepository,
} from "@/app/lib/github";

import { portfolioConfig } from "@/app/lib/portfolioConfig";

import type {
	PortfolioContact,
	PortfolioData,
	PortfolioEducation,
	PortfolioExperience,
	PortfolioProfile,
	PortfolioProject,
	PortfolioSkill,
} from "./types";

function mapGitHubRepository(repository: GitHubRepository): PortfolioProject {
	// Prefer GitHub's language spelling over a matching lowercase topic.
	const technologies = new Map<string, string>();
	for (const name of [
		...getRepositoryLanguages(repository),
		...repository.topics,
	]) {
		const key = name.toLowerCase();
		if (!technologies.has(key)) technologies.set(key, name);
	}

	return {
		id: String(repository.id),
		name: repository.name,
		description: repository.description ?? "No description available.",
		technologies: [...technologies.values()],
		repositoryUrl: repository.html_url,
		liveUrl: repository.homepage || undefined,
		stars: repository.stargazers_count,
	};
}

export function getPortfolioProfile(): PortfolioProfile {
	return portfolioConfig.profile;
}

export function getPortfolioSkills(): PortfolioSkill[] {
	return portfolioConfig.skills;
}

export function getPortfolioExperience(): PortfolioExperience[] {
	return portfolioConfig.experience;
}

export function getPortfolioEducation(): PortfolioEducation[] {
	return portfolioConfig.education;
}

export function getPortfolioContact(): PortfolioContact {
	const { contact, github } = portfolioConfig;
	if (!github.username) return contact;

	return { ...contact, githubUrl: "https://github.com/" + github.username };
}

export async function getPortfolioProjectList(): Promise<PortfolioProject[]> {
	if (!portfolioConfig.github.loadProjects) return portfolioConfig.projects;

	const repositories = await getPortfolioProjects();
	return repositories.map(mapGitHubRepository);
}

export async function getPortfolioData(): Promise<PortfolioData> {
	return {
		profile: getPortfolioProfile(),
		skills: getPortfolioSkills(),
		projects: await getPortfolioProjectList(),
		experience: getPortfolioExperience(),
		education: getPortfolioEducation(),
		contact: getPortfolioContact(),
	};
}
