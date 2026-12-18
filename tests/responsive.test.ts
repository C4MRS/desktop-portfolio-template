import { describe, expect, it } from "vitest";

import {
	getResponsiveLayout,
	RESPONSIVE_BREAKPOINTS,
} from "@/app/lib/responsive";

describe("responsive layout", () => {
	it("uses the mobile layout below 768px", () => {
		expect(getResponsiveLayout(375)).toBe("mobile");
		expect(getResponsiveLayout(767)).toBe("mobile");
	});

	it("uses the tablet layout between 768px and 1023px", () => {
		expect(getResponsiveLayout(768)).toBe("tablet");
		expect(getResponsiveLayout(900)).toBe("tablet");
		expect(getResponsiveLayout(1023)).toBe("tablet");
	});

	it("uses the desktop layout from 1024px", () => {
		expect(getResponsiveLayout(1024)).toBe("desktop");
		expect(getResponsiveLayout(1440)).toBe("desktop");
	});

	it("exposes consistent breakpoints", () => {
		expect(RESPONSIVE_BREAKPOINTS).toEqual({
			mobile: 767,
			tablet: 1023,
			desktop: 1024,
		});
	});
});
