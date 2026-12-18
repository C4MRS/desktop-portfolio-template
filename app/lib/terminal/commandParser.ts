export interface ParsedCommand {
	name: string;
	args: string[];
}

export function parseCommand(input: string): ParsedCommand | null {
	const tokens: string[] = [];

	let token = "";
	let quote: "'" | '"' | null = null;
	let escaped = false;

	for (const character of input.trim()) {
		if (escaped) {
			token += character;
			escaped = false;
			continue;
		}

		if (character === "\\" && quote !== "'") {
			escaped = true;
			continue;
		}

		if (
			(character === "'" || character === '"') &&
			(!quote || quote === character)
		) {
			quote = quote ? null : character;
			continue;
		}

		if (/\s/.test(character) && !quote) {
			if (token) {
				tokens.push(token);
			}

			token = "";
			continue;
		}

		token += character;
	}

	if (escaped) {
		token += "\\";
	}

	if (quote) {
		throw new Error("Unclosed quote in command.");
	}

	if (token) {
		tokens.push(token);
	}

	if (tokens.length === 0) {
		return null;
	}

	return {
		name: tokens[0].toLowerCase(),
		args: tokens.slice(1),
	};
}
