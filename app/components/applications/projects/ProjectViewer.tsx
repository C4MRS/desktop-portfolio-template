"use client";

import { useEffect, useState } from "react";
import { FolderGit2, LoaderCircle, RefreshCw } from "lucide-react";

import { getPortfolioProjectList } from "@/app/lib/portfolio/portfolioRepository";
import type { PortfolioProject } from "@/app/lib/portfolio/types";

import EmptyState from "../shared/EmptyState";
import ProjectCard from "./ProjectCard";
import ProjectDetails from "./ProjectDetails";

interface ProjectsViewerProps {
	initialProjectPath?: string;
}

function slugify(value: string): string {
	return (
		value
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-|-$/g, "") || "project"
	);
}

export default function ProjectsViewer({
	initialProjectPath,
}: ProjectsViewerProps) {
	const [projects, setProjects] = useState<PortfolioProject[]>([]);
	const [selectedProject, setSelectedProject] =
		useState<PortfolioProject | null>(null);

	const [hasError, setHasError] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [reloadKey, setReloadKey] = useState(0);

	useEffect(() => {
		let cancelled = false;

		async function loadProjects() {
			try {
				const result = await getPortfolioProjectList();

				if (cancelled) return;

				setHasError(false);
				setProjects(result);

				if (initialProjectPath) {
					const requestedSlug = initialProjectPath
						.split("/")
						.filter(Boolean)
						.at(-1);

					const requestedProject = result.find(
						(project) => slugify(project.id || project.name) === requestedSlug,
					);

					setSelectedProject(requestedProject ?? null);
				} else {
					setSelectedProject(null);
				}
			} catch {
				if (cancelled) return;
				setSelectedProject(null);
				setHasError(true);
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		}

		void loadProjects();

		return () => {
			cancelled = true;
		};
	}, [reloadKey, initialProjectPath]);

	function refreshProjects() {
		setIsLoading(true);
		setReloadKey((current) => current + 1);
	}

	return (
		<div className="h-full overflow-y-auto bg-transparent p-4 text-[var(--foreground)] sm:p-6">
			<div className="mx-auto max-w-5xl">
				{selectedProject ? (
					<ProjectDetails
						project={selectedProject}
						onBack={() => setSelectedProject(null)}
					/>
				) : (
					<div className="space-y-6">
						<div className="flex flex-wrap items-center justify-between gap-4">
							<div>
								<div className="flex items-center gap-3">
									<FolderGit2
										size={24}
										className="text-[var(--accent)]"
										aria-hidden="true"
									/>

									<h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
										Projects
									</h1>
								</div>

								<p className="mt-2 text-sm text-[var(--muted)]">
									Explore repositories and development projects.
								</p>
							</div>

							<button
								type="button"
								onClick={refreshProjects}
								disabled={isLoading}
								aria-label="Refresh projects"
								className="
									inline-flex items-center gap-2 rounded-xl
									border border-[var(--window-border)]
									bg-[var(--surface-raised)]
									px-4 py-2 text-sm font-medium
									text-[var(--foreground)]
									transition-colors
									hover:border-[var(--accent)]
									hover:bg-[var(--surface)]
									disabled:cursor-not-allowed disabled:opacity-50
								"
							>
								<RefreshCw
									size={15}
									aria-hidden="true"
									className={isLoading ? "animate-spin" : ""}
								/>
								Refresh
							</button>
						</div>

						{isLoading ? (
							<div
								role="status"
								className="flex min-h-52 items-center justify-center gap-3 text-sm text-[var(--muted)]"
							>
								<LoaderCircle
									size={20}
									className="animate-spin text-[var(--accent)]"
									aria-hidden="true"
								/>
								Loading projects...
							</div>
						) : hasError ? (
							<EmptyState
								title="Unable to load GitHub projects"
								description="Select Refresh to try again."
							/>
						) : projects.length === 0 ? (
							<EmptyState
								title="No projects available"
								description="Projects will appear here when they become available."
							/>
						) : (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
								{projects.map((project) => (
									<ProjectCard
										key={project.id}
										project={project}
										onOpen={setSelectedProject}
									/>
								))}
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
