"use client";

import { CalendarDays, GraduationCap } from "lucide-react";

import { getPortfolioEducation } from "@/app/lib/portfolio/portfolioRepository";

import EmptyState from "../shared/EmptyState";
import PortfolioSection from "../shared/PortfolioSection";

export default function Education() {
	const education = getPortfolioEducation();

	return (
		<div className="h-full overflow-y-auto bg-transparent p-4 text-[var(--foreground)] sm:p-6">
			<div className="mx-auto max-w-3xl">
				<PortfolioSection
					title="Education"
					description="Academic background and educational milestones."
				>
					{education.length === 0 ? (
						<EmptyState
							title="No education added yet"
							description="Education details will appear here once they are available."
						/>
					) : (
						<div className="space-y-4">
							{education.map((item) => (
								<article key={item.id} className="portfolio-card p-5 sm:p-6">
									<div className="flex items-start gap-4">
										<div
											className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
											style={{
												borderColor:
													"color-mix(in srgb, var(--accent) 30%, var(--window-border))",
												backgroundColor:
													"color-mix(in srgb, var(--accent) 12%, var(--surface-card))",
											}}
										>
											<GraduationCap
												size={24}
												className="text-[var(--accent)]"
												aria-hidden="true"
											/>
										</div>

										<div className="min-w-0">
											<h3 className="text-base font-semibold">{item.degree}</h3>

											<p className="mt-1 text-sm text-[var(--muted)]">
												{item.institution}
											</p>

											{item.field && (
												<p className="mt-1 text-sm text-[var(--muted)]">
													{item.field}
												</p>
											)}
										</div>
									</div>

									<div className="mt-5 flex items-center gap-2 text-xs text-[var(--muted)]">
										<CalendarDays size={14} aria-hidden="true" />
										<span>
											{item.startDate} – {item.endDate ?? "Present"}
										</span>
									</div>

									{item.description && (
										<p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--foreground)]">
											{item.description}
										</p>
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
