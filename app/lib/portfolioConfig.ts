import config from "@/portfolio.json";
import type { PortfolioConfig } from "./portfolio/schema.mjs";

// The npm dev and build scripts validate the JSON before Next.js starts.
// Keep the validator out of the browser bundle.
// JSON imports widen the validated appearance literals to strings.
export const portfolioConfig: PortfolioConfig = config as typeof config &
	Pick<PortfolioConfig, "appearance">;
