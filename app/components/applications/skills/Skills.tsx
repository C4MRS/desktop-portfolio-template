"use client";

import { Code2, Layers3 } from "lucide-react";

import { getPortfolioSkills } from "@/app/lib/portfolio/portfolioRepository";

import EmptyState from "../shared/EmptyState";
import PortfolioSection from "../shared/PortfolioSection";
import SkillBadge from "../shared/SkillBadge";

export default function Skills() {
	const skills = getPortfolioSkills();

	const categories = [...new Set(skills.map((skill) => skill.category))];

	return (
		<div className="h-full overflow-y-auto bg-transparent p-4 text-[var(--foreground)] sm:p-6">
			<div className="mx-auto max-w-4xl space-y-6">
				<header className="portfolio-card flex items-center gap-4 p-5 sm:p-6">
					<div
						className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border"
						style={{
							borderColor:
								"color-mix(in srgb, var(--accent) 35%, var(--window-border))",
							backgroundColor:
								"color-mix(in srgb, var(--accent) 14%, var(--surface-card))",
						}}
					>
						<Code2
							size={28}
							className="text-[var(--accent)]"
							aria-hidden="true"
						/>
					</div>

					<div className="min-w-0">
						<h1 className="text-2xl font-semibold tracking-tight">
							Technical Skills
						</h1>

						<p className="mt-1 text-sm text-[var(--muted)]">
							Technologies, tools and technologies I work with.
						</p>
					</div>
				</header>

				<PortfolioSection
					title="Skills & Technologies"
					description={`${skills.length} skills across ${categories.length} categories.`}
				>
					{skills.length === 0 ? (
						<EmptyState
							title="No skills available"
							description="Skills will appear here once they have been configured."
						/>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{categories.map((category) => {
								const categorySkills = skills.filter(
									(skill) => skill.category === category,
								);

								return (
									<section
										key={category}
										className="portfolio-card min-w-0 p-5"
									>
										<div className="mb-4 flex items-center justify-between gap-3">
											<div className="flex min-w-0 items-center gap-2">
												<Layers3
													size={17}
													className="shrink-0 text-[var(--accent)]"
													aria-hidden="true"
												/>

												<h2 className="truncate text-sm font-semibold">
													{category}
												</h2>
											</div>

											<span className="shrink-0 rounded-full bg-[var(--surface-raised)] px-2 py-1 text-xs text-[var(--muted)]">
												{categorySkills.length}
											</span>
										</div>

										<div className="flex flex-wrap gap-2">
											{categorySkills.map((skill) => (
												<SkillBadge key={skill.id} name={skill.name} />
											))}
										</div>
									</section>
								);
							})}
						</div>
					)}
				</PortfolioSection>
			</div>
		</div>
	);
}
