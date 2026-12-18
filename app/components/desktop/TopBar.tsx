"use client";

import { useEffect, useRef, useState } from "react";
import { Wifi, Volume2, Power, Monitor, Info } from "lucide-react";

export default function TopBar() {
	const [currentTime, setCurrentTime] = useState<Date | null>(null);
	const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const updateTime = () => setCurrentTime(new Date());
		updateTime();

		const interval = window.setInterval(updateTime, 1000);
		return () => window.clearInterval(interval);
	}, []);

	useEffect(() => {
		if (!isSystemMenuOpen) return;

		function handlePointerDown(event: PointerEvent) {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setIsSystemMenuOpen(false);
			}
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") setIsSystemMenuOpen(false);
		}

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isSystemMenuOpen]);

	const formattedTime = currentTime
		? new Intl.DateTimeFormat("en-US", {
				weekday: "short",
				day: "numeric",
				month: "short",
				hour: "2-digit",
				minute: "2-digit",
			}).format(currentTime)
		: "--:--";

	return (
		<header className="top-bar relative z-50 flex h-10 w-full shrink-0 items-center justify-between border-b border-white/10 bg-slate-950/50 px-4 text-sm text-white backdrop-blur-xl">
			<div className="flex min-w-0 items-center gap-3">
				<span className="truncate font-semibold tracking-wide">
					PortfolioOS
				</span>
				<span className="hidden rounded-md bg-white/10 px-2 py-0.5 text-xs text-white/60 sm:inline">
					Desktop
				</span>
			</div>

			<div className="top-bar-clock absolute left-1/2 -translate-x-1/2 text-xs font-medium text-white/90">
				<time suppressHydrationWarning>{formattedTime}</time>
			</div>

			<div ref={menuRef} className="relative shrink-0">
				<button
					type="button"
					aria-label="Open System Menu"
					aria-expanded={isSystemMenuOpen}
					aria-controls="system-panel"
					onClick={() => setIsSystemMenuOpen((previous) => !previous)}
					className="
						flex min-h-10 min-w-10 cursor-pointer items-center justify-center gap-3
						rounded-lg px-3 py-1.5 transition-colors hover:bg-white/10
						focus-visible:outline-2 focus-visible:outline-[var(--accent)]
					"
				>
					<Wifi size={15} aria-hidden="true" />
					<Volume2 size={15} aria-hidden="true" />
					<Power size={15} aria-hidden="true" />
				</button>

				{isSystemMenuOpen && (
					<div
						id="system-panel"
						role="region"
						aria-label="System Information"
						className="
							absolute top-full right-0 mt-2 w-[min(18rem,calc(100vw-1rem))]
							rounded-xl border border-white/15 bg-slate-900/95 p-4
							shadow-2xl backdrop-blur-xl
						"
					>
						<div className="mb-3 border-b border-white/10 pb-3">
							<p className="text-sm font-semibold">PortfolioOS</p>
							<p className="mt-1 text-xs text-white/60">
								Personal Developer Portfolio
							</p>
						</div>

						<div className="space-y-4">
							<div className="flex items-center gap-3 text-sm text-white/80">
								<Wifi size={17} aria-hidden="true" />
								<span>Web Environment</span>
							</div>
							<div className="flex items-center gap-3 text-sm text-white/80">
								<Monitor size={17} aria-hidden="true" />
								<span>Virtual Desktop</span>
							</div>
							<div className="flex items-center gap-3 text-sm text-white/80">
								<Info size={17} aria-hidden="true" />
								<span>PortfolioOS v0.1.0</span>
							</div>
						</div>
					</div>
				)}
			</div>
		</header>
	);
}
