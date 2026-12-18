import type { ReactNode } from "react";

interface PortfolioSectionProps {
	title: string;
	description?: string;
	children: ReactNode;
}

export default function PortfolioSection({
	title,
	description,
	children,
}: PortfolioSectionProps) {
	return (
		<section className="space-y-5">
			<div>
				<h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
					{title}
				</h2>

				{description && (
					<p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
				)}
			</div>

			{children}
		</section>
	);
}
