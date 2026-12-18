"use client";

import useMediaQuery from "./useMediaQuery";

export default function useIsTouchDevice(): boolean {
	return useMediaQuery("(hover: none) and (pointer: coarse)");
}
