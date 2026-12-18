export const RESPONSIVE_BREAKPOINTS = {
	mobile: 767,
	tablet: 1023,
	desktop: 1024,
} as const;

export const RESPONSIVE_QUERIES = {
	mobile: `(max-width: ${RESPONSIVE_BREAKPOINTS.mobile}px)`,
	tablet: `(min-width: 768px) and (max-width: ${RESPONSIVE_BREAKPOINTS.tablet}px)`,
	desktop: `(min-width: ${RESPONSIVE_BREAKPOINTS.desktop}px)`,
} as const;

export type ResponsiveLayout = "mobile" | "tablet" | "desktop";

export function getResponsiveLayout(width: number): ResponsiveLayout {
	if (width <= RESPONSIVE_BREAKPOINTS.mobile) {
		return "mobile";
	}

	if (width <= RESPONSIVE_BREAKPOINTS.tablet) {
		return "tablet";
	}

	return "desktop";
}
