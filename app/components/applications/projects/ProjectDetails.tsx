"use client";

import Image from "next/image";
import {
	ArrowLeft,
	ArrowUpRight,
	ExternalLink,
	FolderGit2,
	Star,
} from "lucide-react";

import type { PortfolioProject } from "@/app/lib/portfolio/types";

import SkillBadge from "../shared/SkillBadge";

interface ProjectDetailsProps {
	project: PortfolioProject;
	onBack: () => void;
}

export default function ProjectDetails({
	project,
	onBack,
}: ProjectDetailsProps) {
	return (
		<div className="mx-auto max-w-3xl space-y-5">
			<button
				type="button"
				onClick={onBack}
				className="
					inline-flex items-center gap-2 rounded-lg
					border border-transparent px-3 py-2
					text-sm font-medium text-[var(--muted)]
					transition-colors
					hover:border-[var(--window-border)]
					hover:bg-[var(--surface-raised)]
					hover:text-[var(--accent)]
					focus-visible:outline-2
					focus-visible:outline-offset-2
					focus-visible:outline-[var(--accent)]
				"
			>
				<ArrowLeft size={16} aria-hidden="true" />
				Back to projects
			</button>

			<section
				className="
					overflow-hidden rounded-2xl border p-5 shadow-xl
					text-[var(--foreground)]
					backdrop-blur-2xl
					sm:p-6
				"
				style={{
					backgroundColor:
						"color-mix(in srgb, var(--background) 88%, var(--surface-raised))",
					borderColor:
						"color-mix(in srgb, var(--accent) 35%, var(--window-border))",
				}}
			>
				<div className="flex min-w-0 items-start gap-4">
					<div
						className="
							flex h-12 w-12 shrink-0 items-center justify-center
							rounded-xl border
						"
						style={{
							backgroundColor:
								"color-mix(in srgb, var(--accent) 14%, var(--surface))",
							borderColor:
								"color-mix(in srgb, var(--accent) 35%, var(--window-border))",
						}}
					>
						<FolderGit2
							size={25}
							className="text-[var(--accent)]"
							aria-hidden="true"
						/>
					</div>

					<div className="min-w-0 flex-1">
						{project.featured && (
							<p className="mb-1 text-xs font-medium text-[var(--accent)]">
								Featured
							</p>
						)}
						<h1 className="break-words text-2xl font-semibold tracking-tight text-[var(--foreground)]">
							{project.name}
						</h1>

						<p className="mt-2 text-sm leading-6 text-[var(--muted)]">
							{project.description}
						</p>
					</div>
				</div>

				{project.imageUrl && (
					<Image
						src={project.imageUrl}
						alt={project.name + " preview"}
						width={960}
						height={540}
						unoptimized
						referrerPolicy="no-referrer"
						className="mt-6 h-auto max-h-96 w-full rounded-xl object-contain"
					/>
				)}

				{project.longDescription && (
					<div className="mt-6 border-t border-[var(--window-border)] pt-6">
						<h2 className="text-sm font-semibold text-[var(--foreground)]">
							Overview
						</h2>

						<p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--foreground)]">
							{project.longDescription}
						</p>
					</div>
				)}

				{project.technologies.length > 0 && (
					<div className="mt-6 border-t border-[var(--window-border)] pt-6">
						<h2 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
							Technologies
						</h2>

						<div className="flex flex-wrap gap-2">
							{project.technologies.map((technology) => (
								<SkillBadge key={technology} name={technology} />
							))}
						</div>
					</div>
				)}

				{typeof project.stars === "number" && (
					<div className="mt-6 flex items-center gap-2 text-sm text-[var(--muted)]">
						<Star
							size={16}
							className="text-[var(--accent)]"
							aria-hidden="true"
						/>
						<span>{project.stars} GitHub stars</span>
					</div>
				)}

				{(project.repositoryUrl || project.liveUrl) && (
					<div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--window-border)] pt-6">
						{project.repositoryUrl && (
							<a
								href={project.repositoryUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="
									inline-flex items-center gap-2 rounded-xl
									border border-[var(--window-border)]
									bg-[var(--surface-raised)]
									px-4 py-2.5 text-sm font-medium
									text-[var(--foreground)]
									transition-colors
									hover:border-[var(--accent)]
									hover:bg-[var(--surface)]
									focus-visible:outline-2
									focus-visible:outline-offset-2
									focus-visible:outline-[var(--accent)]
								"
							>
								<FolderGit2 size={16} aria-hidden="true" />
								View Repository
								<ExternalLink size={14} aria-hidden="true" />
							</a>
						)}

						{project.liveUrl && (
							<a
								href={project.liveUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="
									inline-flex items-center gap-2 rounded-xl
									border border-[var(--accent)]
									px-4 py-2.5 text-sm font-semibold
									text-[var(--foreground)]
									transition-colors
									hover:brightness-110
									focus-visible:outline-2
									focus-visible:outline-offset-2
									focus-visible:outline-[var(--accent)]
								"
								style={{
									backgroundColor:
										"color-mix(in srgb, var(--accent) 18%, var(--surface))",
								}}
							>
								Live Demo
								<ArrowUpRight size={16} aria-hidden="true" />
							</a>
						)}
					</div>
				)}
			</section>
		</div>
	);
}
