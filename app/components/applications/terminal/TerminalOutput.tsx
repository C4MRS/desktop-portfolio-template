"use client";

export interface TerminalLine {
	id: number;
	command: string;
	workingDirectory: string;
	output: string[];
}

interface TerminalOutputProps {
	lines: TerminalLine[];
}

export default function TerminalOutput({ lines }: TerminalOutputProps) {
	return (
		<div className="space-y-4 font-mono text-[12px] leading-5 sm:text-[13px]">
			{lines.map((line) => (
				<section key={line.id} aria-label={`Command ${line.command}`}>
					<div className="flex flex-wrap gap-x-2 text-emerald-300">
						<span className="text-sky-300">visitor@portfolio-os</span>

						<span className="text-slate-500">{line.workingDirectory}</span>

						<span className="text-white">$ {line.command}</span>
					</div>

					{line.output.length > 0 && (
						<pre className="mt-1 whitespace-pre-wrap break-words text-slate-300">
							{line.output.join("\n")}
						</pre>
					)}
				</section>
			))}
		</div>
	);
}
