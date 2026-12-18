import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
}

export default function Button({
	variant = "secondary",
	className = "",
	...props
}: ButtonProps) {
	return (
		<button
			{...props}
			className={`ui-button ui-button-${variant} ${className}`}
		/>
	);
}
