import { Inbox } from "lucide-react";

interface EmptyStateProps {
	title: string;
	description: string;
}

export default function EmptyState({ title, description }: EmptyStateProps) {
	return (
		<div
			role="status"
			className="portfolio-card flex min-h-52 flex-col items-center justify-center p-8 text-center"
		>
			<Inbox
				size={32}
				strokeWidth={1.4}
				className="mb-4 text-[var(--accent)]"
				aria-hidden="true"
			/>

			<h3 className="text-sm font-semibold text-[var(--foreground)]">
				{title}
			</h3>

			<p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
				{description}
			</p>
		</div>
	);
}
