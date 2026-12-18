"use client";

import {
	ArrowUpRight,
	BriefcaseBusiness,
	CodeXml,
	Globe,
	Mail,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { getPortfolioContact } from "@/app/lib/portfolio/portfolioRepository";

import EmptyState from "../shared/EmptyState";
import PortfolioSection from "../shared/PortfolioSection";

interface ContactLink {
	id: string;
	label: string;
	value: string;
	href: string;
	icon: LucideIcon;
}

export default function Contact() {
	const contact = getPortfolioContact();

	const links: ContactLink[] = [];

	if (contact.email) {
		links.push({
			id: "email",
			label: "Email",
			value: contact.email,
			href: `mailto:${contact.email}`,
			icon: Mail,
		});
	}

	if (contact.githubUrl) {
		links.push({
			id: "github",
			label: "GitHub",
			value: contact.githubUrl,
			href: contact.githubUrl,
			icon: CodeXml,
		});
	}

	if (contact.linkedinUrl) {
		links.push({
			id: "linkedin",
			label: "LinkedIn",
			value: contact.linkedinUrl,
			href: contact.linkedinUrl,
			icon: BriefcaseBusiness,
		});
	}

	if (contact.websiteUrl) {
		links.push({
			id: "website",
			label: "Website",
			value: contact.websiteUrl,
			href: contact.websiteUrl,
			icon: Globe,
		});
	}

	return (
		<div className="h-full overflow-y-auto bg-transparent p-4 text-[var(--foreground)] sm:p-6">
			<div className="mx-auto max-w-3xl">
				<PortfolioSection
					title="Contact"
					description="Get in touch and explore professional profiles."
				>
					{links.length === 0 ? (
						<EmptyState
							title="No contact information available"
							description="Contact details will appear here once they are configured."
						/>
					) : (
						<div className="grid gap-4 sm:grid-cols-2">
							{links.map((link) => {
								const Icon = link.icon;
								const isEmail = link.href.startsWith("mailto:");

								return (
									<a
										key={link.id}
										href={link.href}
										target={isEmail ? undefined : "_blank"}
										rel={isEmail ? undefined : "noopener noreferrer"}
										className="
											portfolio-card portfolio-card-interactive
											group flex items-center gap-4 p-5
											focus-visible:outline-2
											focus-visible:outline-offset-2
											focus-visible:outline-[var(--accent)]
										"
									>
										<div
											className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
											style={{
												borderColor:
													"color-mix(in srgb, var(--accent) 30%, var(--window-border))",
												backgroundColor:
													"color-mix(in srgb, var(--accent) 12%, var(--surface-card))",
											}}
										>
											<Icon
												size={22}
												className="text-[var(--accent)]"
												aria-hidden="true"
											/>
										</div>

										<div className="min-w-0 flex-1">
											<h3 className="text-sm font-semibold text-[var(--foreground)]">
												{link.label}
											</h3>

											<p className="mt-1 truncate text-xs text-[var(--muted)]">
												{link.value}
											</p>
										</div>

										<ArrowUpRight
											size={17}
											className="shrink-0 text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]"
											aria-hidden="true"
										/>
									</a>
								);
							})}
						</div>
					)}
				</PortfolioSection>
			</div>
		</div>
	);
}
