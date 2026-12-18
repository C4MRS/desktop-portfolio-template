"use client";

import { useEffect, useRef, useState } from "react";

import type { KeyboardEvent } from "react";

import { TerminalSquare } from "lucide-react";

import { executeCommand } from "@/app/lib/terminal/commandExecutor";

import TerminalInput from "./TerminalInput";
import TerminalOutput, { type TerminalLine } from "./TerminalOutput";

const INITIAL_DIRECTORY = "/home/visitor";

export default function Terminal() {
	const [command, setCommand] = useState("");
	const [currentDirectory, setCurrentDirectory] = useState(INITIAL_DIRECTORY);

	const [lines, setLines] = useState<TerminalLine[]>([]);
	const [commandHistory, setCommandHistory] = useState<string[]>([]);
	const [historyIndex, setHistoryIndex] = useState(-1);
	const [isRunning, setIsRunning] = useState(false);

	const inputRef = useRef<HTMLInputElement>(null);
	const outputRef = useRef<HTMLDivElement>(null);
	const lineId = useRef(0);

	useEffect(() => {
		const output = outputRef.current;

		if (output) {
			output.scrollTop = output.scrollHeight;
		}
	}, [lines]);

	async function handleSubmit() {
		const submittedCommand = command.trim();

		if (!submittedCommand || isRunning) {
			return;
		}

		setCommand("");

		setCommandHistory((previous) => [...previous, submittedCommand]);

		setHistoryIndex(-1);
		setIsRunning(true);

		try {
			const result = await executeCommand(submittedCommand, currentDirectory);

			setCurrentDirectory(result.currentDirectory);

			if (result.clearScreen) {
				setLines([]);
			} else {
				setLines((previous) => [
					...previous,
					{
						id: lineId.current++,
						command: submittedCommand,
						workingDirectory: currentDirectory,
						output: result.output,
					},
				]);
			}
		} finally {
			setIsRunning(false);
			inputRef.current?.focus();
		}
	}

	function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		if (event.key === "ArrowUp") {
			event.preventDefault();

			if (commandHistory.length === 0) {
				return;
			}

			const nextIndex =
				historyIndex < 0
					? commandHistory.length - 1
					: Math.max(0, historyIndex - 1);

			setHistoryIndex(nextIndex);
			setCommand(commandHistory[nextIndex]);
		}

		if (event.key === "ArrowDown") {
			event.preventDefault();

			if (historyIndex < 0) {
				return;
			}

			const nextIndex = historyIndex + 1;

			if (nextIndex >= commandHistory.length) {
				setHistoryIndex(-1);
				setCommand("");
			} else {
				setHistoryIndex(nextIndex);
				setCommand(commandHistory[nextIndex]);
			}
		}
	}

	return (
		<div className="flex h-full min-h-0 flex-col bg-[#080d16] text-slate-200">
			<div className="flex items-center gap-2 border-b border-white/[0.08] px-4 py-2.5">
				<TerminalSquare
					size={15}
					className="text-emerald-300"
					aria-hidden="true"
				/>

				<span className="text-xs font-medium text-slate-300">
					PortfolioOS Terminal
				</span>

				<span className="ml-auto text-[10px] text-slate-500">
					Read-only environment
				</span>
			</div>

			<div
				ref={outputRef}
				className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
				onClick={() => inputRef.current?.focus()}
			>
				<div className="mb-4 font-mono text-[12px] leading-5 text-slate-400">
					<p className="text-emerald-300">PortfolioOS [Version 1.0]</p>

					<p>Welcome to the PortfolioOS simulated terminal.</p>

					<p>
						Type <span className="text-white">help</span> to see available
						commands.
					</p>
				</div>

				<TerminalOutput lines={lines} />
			</div>

			<div className="border-t border-white/[0.08] px-4 py-3">
				<TerminalInput
					value={command}
					inputRef={inputRef}
					onChange={setCommand}
					onSubmit={() => void handleSubmit()}
					onKeyDown={handleKeyDown}
				/>
			</div>
		</div>
	);
}
