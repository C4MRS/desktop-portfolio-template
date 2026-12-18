"use client";

import Image from "next/image";
import { MapPin, UserRound, Code2 } from "lucide-react";

import {
	getPortfolioProfile,
	getPortfolioSkills,
} from "@/app/lib/portfolio/portfolioRepository";

import PortfolioSection from "../shared/PortfolioSection";
import SkillBadge from "../shared/SkillBadge";
import EmptyState from "../shared/EmptyState";

export default function AboutMe() {
	const profile = getPortfolioProfile();
	const skills = getPortfolioSkills();

	const categories = [...new Set(skills.map((skill) => skill.category))];

	return (
		<div className="h-full overflow-y-auto bg-transparent p-4 text-[var(--foreground)] sm:p-6">
			<div className="mx-auto max-w-4xl space-y-8">
				<section className="portfolio-card p-5 shadow-xl sm:p-6">
					<div className="flex flex-col gap-5 sm:flex-row sm:items-center">
						<div
							className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border"
							style={{
								borderColor:
									"color-mix(in srgb, var(--accent) 35%, var(--window-border))",
								backgroundColor:
									"color-mix(in srgb, var(--accent) 14%, var(--surface-card))",
							}}
						>
							{profile.avatarUrl ? (
								<Image
									width={80}
									height={80}
									unoptimized
									src={profile.avatarUrl}
									alt={`${profile.name} avatar`}
									className="h-full w-full object-cover"
								/>
							) : (
								<UserRound
									size={36}
									style={{ color: "var(--accent)" }}
									aria-hidden="true"
								/>
							)}
						</div>

						<div className="min-w-0">
							<p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
								About Me
							</p>

							<h1 className="mt-2 text-2xl font-semibold tracking-tight">
								{profile.name}
							</h1>

							<p className="mt-1 text-sm text-[var(--muted)]">{profile.role}</p>

							{profile.location && (
								<div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
									<MapPin
										size={14}
										className="text-[var(--accent)]"
										aria-hidden="true"
									/>
									<span>{profile.location}</span>
								</div>
							)}
						</div>
					</div>

					<p className="mt-6 border-t border-[var(--window-border)] pt-5 text-sm leading-7 text-[var(--foreground)]">
						{profile.bio}
					</p>
				</section>

				<PortfolioSection
					title="Technical Skills"
					description="Languages, frameworks, and development tools."
				>
					{skills.length === 0 ? (
						<EmptyState
							title="No skills available"
							description="Technical skills have not been added yet."
						/>
					) : (
						<div className="space-y-4">
							{categories.map((category) => (
								<div key={category} className="portfolio-card p-5">
									<div className="mb-4 flex items-center gap-2">
										<Code2
											size={16}
											className="text-[var(--accent)]"
											aria-hidden="true"
										/>

										<h3 className="text-sm font-medium">{category}</h3>
									</div>

									<div className="flex flex-wrap gap-2">
										{skills
											.filter((skill) => skill.category === category)
											.map((skill) => (
												<SkillBadge key={skill.id} name={skill.name} />
											))}
									</div>
								</div>
							))}
						</div>
					)}
				</PortfolioSection>
			</div>
		</div>
	);
}
