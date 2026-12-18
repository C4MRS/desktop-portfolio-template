"use client";

import { BriefcaseBusiness, CalendarDays, MapPin } from "lucide-react";

import { getPortfolioExperience } from "@/app/lib/portfolio/portfolioRepository";

import EmptyState from "../shared/EmptyState";
import PortfolioSection from "../shared/PortfolioSection";
import SkillBadge from "../shared/SkillBadge";

export default function Experience() {
	const experiences = getPortfolioExperience();

	return (
		<div className="h-full overflow-y-auto bg-transparent p-4 text-[var(--foreground)] sm:p-6">
			<div className="mx-auto max-w-3xl">
				<PortfolioSection
					title="Experience"
					description="Professional experience and career milestones."
				>
					{experiences.length === 0 ? (
						<EmptyState
							title="No experience added yet"
							description="Professional experience will appear here once it is available."
						/>
					) : (
						<div className="relative space-y-5 border-l border-[var(--window-border)] pl-6">
							{experiences.map((experience) => (
								<article
									key={experience.id}
									className="portfolio-card relative p-5 sm:p-6"
								>
									<span
										aria-hidden="true"
										className="absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 bg-[var(--surface-card)]"
										style={{ borderColor: "var(--accent)" }}
									/>

									<div className="flex items-start gap-3">
										<BriefcaseBusiness
											size={20}
											className="mt-0.5 shrink-0 text-[var(--accent)]"
											aria-hidden="true"
										/>

										<div className="min-w-0">
											<h3 className="text-base font-semibold">
												{experience.role}
											</h3>

											<p className="mt-1 text-sm text-[var(--muted)]">
												{experience.company}
											</p>
										</div>
									</div>

									<div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--muted)]">
										<span className="inline-flex items-center gap-2">
											<CalendarDays size={14} aria-hidden="true" />
											{experience.startDate} – {experience.endDate ?? "Present"}
										</span>

										{experience.location && (
											<span className="inline-flex items-center gap-2">
												<MapPin size={14} aria-hidden="true" />
												{experience.location}
											</span>
										)}
									</div>

									<p className="mt-5 whitespace-pre-line text-sm leading-7 text-[var(--foreground)]">
										{experience.description}
									</p>

									{experience.technologies &&
										experience.technologies.length > 0 && (
											<div className="mt-5 flex flex-wrap gap-2">
												{experience.technologies.map((technology) => (
													<SkillBadge key={technology} name={technology} />
												))}
											</div>
										)}
								</article>
							))}
						</div>
					)}
				</PortfolioSection>
			</div>
		</div>
	);
}
