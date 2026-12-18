import { ExternalLink, GitFork, Star } from "lucide-react";

import { getRepositoryLanguages, type GitHubRepository } from "@/app/lib/github";

interface GitHubRepositoryDetailsProps {
	repository: GitHubRepository;
}

export default function GitHubRepositoryDetails({
	repository,
}: GitHubRepositoryDetailsProps) {
	return (
		<section
			aria-label={`${repository.name} repository details`}
			className="mx-auto flex w-full max-w-2xl flex-col gap-6"
		>
			<div className="space-y-3">
				<h2 className="break-words text-2xl font-semibold text-white">
					{repository.name}
				</h2>

				<p className="text-sm leading-relaxed text-slate-400">
					{repository.description ?? "No description available."}
				</p>
			</div>

			<div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
				{getRepositoryLanguages(repository).map((language) => (
					<span key={language}>{language}</span>
				))}

				<span className="flex items-center gap-1">
					<Star size={16} aria-hidden="true" />
					{repository.stargazers_count}
				</span>

				{repository.fork && (
					<span className="flex items-center gap-1">
						<GitFork size={16} aria-hidden="true" />
						Fork
					</span>
				)}

				{repository.archived && (
					<span className="rounded-md bg-amber-500/10 px-2 py-1 text-amber-300">
						Archived
					</span>
				)}
			</div>

			<div className="flex flex-wrap gap-3">
				<a
					href={repository.html_url}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
				>
					View on GitHub
					<ExternalLink size={16} aria-hidden="true" />
				</a>

				{repository.homepage && (
					<a
						href={repository.homepage}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
					>
						Live Demo
						<ExternalLink size={16} aria-hidden="true" />
					</a>
				)}
			</div>
		</section>
	);
}
