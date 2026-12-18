import "./globals.css";

import type { Metadata } from "next";
import { portfolioConfig } from "@/app/lib/portfolioConfig";
import ThemeProvider from "@/app/components/theme/ThemeProvider";

const { name, role, bio } = portfolioConfig.profile;

export const metadata: Metadata = {
	title: [name, role].join(" | "),
	description: bio,
	authors: [{ name }],
	icons: { icon: "/icon.svg" },
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body>
				<ThemeProvider>{children}</ThemeProvider>
			</body>
		</html>
	);
}
