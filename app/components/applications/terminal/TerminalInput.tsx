"use client";

import type { FormEvent, KeyboardEvent, RefObject } from "react";

interface TerminalInputProps {
	value: string;
	inputRef: RefObject<HTMLInputElement | null>;
	onChange: (value: string) => void;
	onSubmit: () => void;
	onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export default function TerminalInput({
	value,
	inputRef,
	onChange,
	onSubmit,
	onKeyDown,
}: TerminalInputProps) {
	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		onSubmit();
	}

	return (
		<form
			onSubmit={handleSubmit}
			className="flex items-center gap-2 font-mono text-[12px] sm:text-[13px]"
		>
			<span className="shrink-0 text-emerald-300" aria-hidden="true">
				visitor@portfolio-os
			</span>

			<span className="shrink-0 text-slate-500" aria-hidden="true">
				$
			</span>

			<label className="sr-only" htmlFor="terminal-command">
				Enter a terminal command
			</label>

			<input
				ref={inputRef}
				id="terminal-command"
				autoComplete="off"
				spellCheck={false}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				onKeyDown={onKeyDown}
				className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-slate-600"
				placeholder="Type help to get started"
			/>
		</form>
	);
}
