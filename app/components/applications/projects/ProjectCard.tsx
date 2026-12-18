import { ArrowUpRight, FolderGit2, Star } from "lucide-react";

import type { PortfolioProject } from "@/app/lib/portfolio/types";

import SkillBadge from "../shared/SkillBadge";

interface ProjectCardProps {
	project: PortfolioProject;
	onOpen: (project: PortfolioProject) => void;
}

export default function ProjectCard({ project, onOpen }: ProjectCardProps) {
	return (
		<button
			type="button"
			onClick={() => onOpen(project)}
			aria-label={`View details for ${project.name}`}
			className="
				portfolio-card portfolio-card-interactive
				group flex h-full w-full flex-col p-5 text-left
				shadow-lg
				hover:-translate-y-1
				focus-visible:outline-2 focus-visible:outline-offset-2
				focus-visible:outline-[var(--accent)]
			"
		>
			<div className="flex w-full items-start justify-between gap-3">
				<div className="folder-icon flex h-11 w-11 items-center justify-center rounded-xl border">
					<FolderGit2
						size={22}
						aria-hidden="true"
						className="folder-icon-symbol"
					/>
				</div>

				{project.featured && (
					<span className="text-xs font-medium text-[var(--accent)]">
						Featured
					</span>
				)}
				<ArrowUpRight
					size={18}
					className="text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]"
					aria-hidden="true"
				/>
			</div>

			<h3 className="mt-5 break-words text-base font-semibold text-[var(--foreground)]">
				{project.name}
			</h3>

			<p className="mt-2 mb-auto line-clamp-3 text-sm leading-6 text-[var(--muted)]">
				{project.description}
			</p>

			{project.technologies.length > 0 && (
				<div className="mt-5 flex flex-wrap gap-2">
					{project.technologies.map((technology) => (
						<SkillBadge key={technology} name={technology} />
					))}
				</div>
			)}

			{typeof project.stars === "number" && (
				<div className="mt-5 flex items-center gap-1.5 text-xs text-[var(--muted)]">
					<Star size={14} aria-hidden="true" />
					<span>{project.stars} stars</span>
				</div>
			)}
		</button>
	);
}
