"use client";

interface ToggleProps {
	checked: boolean;
	onChange: (value: boolean) => void;
	label: string;
}

export default function Toggle({ checked, onChange, label }: ToggleProps) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			onClick={() => onChange(!checked)}
			className={`ui-toggle ${checked ? "is-on" : ""}`}
		>
			<span className="ui-toggle-thumb" />
		</button>
	);
}
