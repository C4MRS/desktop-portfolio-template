export interface GitHubRepository {
	id: number;
	name: string;
	description: string | null;
	html_url: string;
	homepage: string | null;
	language: string | null;
	languages?: string[];
	stargazers_count: number;
	topics: string[];
	fork: boolean;
	archived: boolean;
}

const githubHeaders = { Accept: "application/vnd.github+json" };

export function getRepositoryLanguages(repository: GitHubRepository): string[] {
	if (repository.languages?.length) return repository.languages;
	return repository.language ? [repository.language] : [];
}

async function loadLanguages(
	username: string,
	repositories: GitHubRepository[],
) {
	// Share a bounded queue so a large portfolio cannot flood GitHub on a cache miss.
	const pending = repositories.values();
	let rateLimited = false;

	async function worker() {
		for (const repository of pending) {
			if (rateLimited) return;
			try {
				const response = await fetch(
					`https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repository.name)}/languages`,
					{ headers: githubHeaders, signal: AbortSignal.timeout(5000) },
				);
				if (
					response.status === 429 ||
					response.headers?.get("x-ratelimit-remaining") === "0" ||
					(response.status === 403 && response.headers?.has("retry-after"))
				) {
					rateLimited = true;
				}
				if (!response.ok) continue;

				const bytes: Record<string, number> = await response.json();
				const languages = Object.entries(bytes)
					.filter(([, count]) => Number.isFinite(count) && count > 0)
					.sort(([, a], [, b]) => b - a)
					.map(([language]) => language);
				if (languages.length) repository.languages = languages;
			} catch {
				// Keep the primary language if this repository's breakdown is unavailable.
			}
		}
	}

	await Promise.all(
		Array.from({ length: Math.min(4, repositories.length) }, worker),
	);
}

export async function getPublicRepositories(
	username: string,
	excludedRepositories: string[] = [],
): Promise<GitHubRepository[]> {
	const repositories: GitHubRepository[] = [];
	let page = 1;

	while (true) {
		const response = await fetch(
			`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&sort=updated`,
			{ headers: githubHeaders },
		);

		if (!response.ok) {
			throw new Error("Failed to fetch GitHub repositories.");
		}

		const batch: GitHubRepository[] = await response.json();

		repositories.push(...batch);

		if (batch.length < 100) {
			break;
		}

		page += 1;
	}

	const excludedNames = new Set(
		[username, ...excludedRepositories].map((name) => name.toLowerCase()),
	);

	const visible = repositories.filter(
		(repository) => !excludedNames.has(repository.name.toLowerCase()),
	);

	await loadLanguages(username, visible);
	return visible;
}

export async function getPortfolioProjects(): Promise<GitHubRepository[]> {
	const response = await fetch("/api/github/projects");

	if (!response.ok) {
		throw new Error("Unable to load GitHub repositories.");
	}

	return response.json();
}
