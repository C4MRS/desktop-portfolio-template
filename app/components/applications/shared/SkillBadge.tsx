interface SkillBadgeProps {
	name: string;
}

export default function SkillBadge({ name }: SkillBadgeProps) {
	return (
		<span
			className="
				inline-flex items-center rounded-lg border
				px-3 py-1.5 text-xs font-medium
				transition-colors duration-200
			"
			style={{
				color: "var(--accent)",
				backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
				borderColor: "color-mix(in srgb, var(--accent) 30%, transparent)",
			}}
		>
			{name}
		</span>
	);
}
