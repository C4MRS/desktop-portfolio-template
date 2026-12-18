import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import GitHubRepositoryDetails from "@/app/components/applications/file-explorer/GitHubRepositoryDetails";

import type { GitHubRepository } from "@/app/lib/github";

const repository: GitHubRepository = {
	id: 123,
	name: "PortfolioOS",
	description: "Desktop-inspired developer portfolio",
	html_url: "https://github.com/example/PortfolioOS",
	homepage: "https://example.com",
	language: "TypeScript",
	stargazers_count: 12,
	topics: [],
	fork: false,
	archived: false,
};

describe("GitHubRepositoryDetails", () => {
	it("renders repository information", () => {
		render(<GitHubRepositoryDetails repository={repository} />);

		expect(
			screen.getByRole("heading", {
				name: "PortfolioOS",
			}),
		).toBeInTheDocument();

		expect(
			screen.getByText("Desktop-inspired developer portfolio"),
		).toBeInTheDocument();

		expect(screen.getByText("TypeScript")).toBeInTheDocument();
		expect(screen.getByText("12")).toBeInTheDocument();
	});

	it("shows the full language breakdown when available", () => {
		const languages = ["JavaScript", "TypeScript", "CSS", "Dockerfile"];
		render(
			<GitHubRepositoryDetails repository={{ ...repository, languages }} />,
		);

		for (const language of languages) {
			expect(screen.getByText(language)).toBeInTheDocument();
		}
	});

	it("renders the GitHub repository link", () => {
		render(<GitHubRepositoryDetails repository={repository} />);

		expect(
			screen.getByRole("link", {
				name: /View on GitHub/i,
			}),
		).toHaveAttribute(
			"href",
			"https://github.com/example/PortfolioOS",
		);
	});

	it("renders the live demo link when available", () => {
		render(<GitHubRepositoryDetails repository={repository} />);

		expect(
			screen.getByRole("link", {
				name: /Live Demo/i,
			}),
		).toHaveAttribute("href", "https://example.com");
	});

	it("hides the live demo link when unavailable", () => {
		render(
			<GitHubRepositoryDetails
				repository={{
					...repository,
					homepage: null,
				}}
			/>,
		);

		expect(
			screen.queryByRole("link", {
				name: /Live Demo/i,
			}),
		).not.toBeInTheDocument();
	});

	it("shows a fallback when the description is missing", () => {
		render(
			<GitHubRepositoryDetails
				repository={{
					...repository,
					description: null,
				}}
			/>,
		);

		expect(
			screen.getByText("No description available."),
		).toBeInTheDocument();
	});
});