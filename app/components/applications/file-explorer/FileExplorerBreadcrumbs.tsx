"use client";

import { ChevronRight, House } from "lucide-react";

interface FileExplorerBreadcrumbsProps {
	currentPath: string;
	onNavigate: (path: string) => void;
}

interface Breadcrumb {
	label: string;
	path: string;
}

const HOME_PATH = "/home/visitor";

function getBreadcrumbs(currentPath: string): Breadcrumb[] {
	const normalizedPath = currentPath.replace(/\/+$/, "") || "/";

	const homeBreadcrumb: Breadcrumb = {
		label: "Home",
		path: HOME_PATH,
	};

	if (normalizedPath === HOME_PATH) {
		return [homeBreadcrumb];
	}

	if (!normalizedPath.startsWith(`${HOME_PATH}/`)) {
		return [
			{
				label: normalizedPath,
				path: normalizedPath,
			},
		];
	}

	const relativePath = normalizedPath.slice(HOME_PATH.length);
	const segments = relativePath.split("/").filter(Boolean);

	const breadcrumbs: Breadcrumb[] = [homeBreadcrumb];
	let accumulatedPath = HOME_PATH;

	for (const segment of segments) {
		accumulatedPath += `/${segment}`;

		breadcrumbs.push({
			label: segment,
			path: accumulatedPath,
		});
	}

	return breadcrumbs;
}

export default function FileExplorerBreadcrumbs({
	currentPath,
	onNavigate,
}: FileExplorerBreadcrumbsProps) {
	const breadcrumbs = getBreadcrumbs(currentPath);

	return (
		<nav
			aria-label="Directory breadcrumbs"
			className="flex min-w-0 items-center gap-0.5 overflow-x-auto"
		>
			{breadcrumbs.map((breadcrumb, index) => {
				const isLast = index === breadcrumbs.length - 1;

				return (
					<div
						key={breadcrumb.path}
						className="flex shrink-0 items-center gap-0.5"
					>
						{index > 0 && (
							<ChevronRight
								size={13}
								strokeWidth={1.8}
								aria-hidden="true"
								className="text-[var(--muted)] opacity-70"
							/>
						)}

						<button
							type="button"
							onClick={() => onNavigate(breadcrumb.path)}
							aria-current={isLast ? "page" : undefined}
							title={breadcrumb.path}
							style={
								isLast
									? {
											backgroundColor:
												"color-mix(in srgb, var(--folder-background-color) var(--folder-background-opacity), transparent)",
										}
									: undefined
							}
							className={[
								"flex items-center gap-1.5 rounded-md px-2 py-1",
								"text-[12px] transition-colors duration-150",
								"focus-visible:outline-2 focus-visible:outline-[var(--accent)]",
								isLast
									? "font-medium text-[var(--foreground)]"
									: "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/[0.05]",
							].join(" ")}
						>
							{index === 0 && breadcrumb.path === HOME_PATH && (
								<House
									size={13}
									strokeWidth={1.8}
									aria-hidden="true"
									className="text-[var(--accent)]"
								/>
							)}

							<span>{breadcrumb.label}</span>
						</button>
					</div>
				);
			})}
		</nav>
	);
}
