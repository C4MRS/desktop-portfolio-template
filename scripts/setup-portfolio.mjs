import { randomUUID } from "node:crypto";
import {
	mkdirSync,
	readFileSync,
	renameSync,
	writeFileSync,
	rmSync,
} from "node:fs";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline";
import { validatePortfolio } from "./portfolio-file.mjs";

const root = new URL("../", import.meta.url);
const file = new URL("portfolio.json", root);
const reader = createInterface({ input: stdin, output: stdout });
const lines = reader[Symbol.asyncIterator]();

async function ask(label, required = false) {
	while (true) {
		stdout.write(label + "  ");
		const answer = await lines.next();
		if (answer.done) throw new Error("Input ended before confirmation.");
		const value = answer.value.trim();
		if (value || !required) return value;
		console.log("Please enter a value.");
	}
}

function saveProfile(previous, profile) {
	const id = randomUUID();
	const backup = ".portfolio-backups/" + id + ".json";
	const temporary = new URL(".portfolio-" + id + ".tmp", root);

	if (!readFileSync(file).equals(previous)) {
		throw new Error("portfolio.json changed during setup. Run setup again.");
	}

	mkdirSync(new URL(".portfolio-backups/", root), {
		recursive: true,
		mode: 0o700,
	});
	writeFileSync(new URL(backup, root), previous, { flag: "wx", mode: 0o600 });
	console.log("Previous profile saved in " + backup);

	try {
		writeFileSync(temporary, JSON.stringify(profile, null, "\t") + "\n", {
			flag: "wx",
		});
		renameSync(temporary, file);
	} finally {
		rmSync(temporary, { force: true });
	}
}

async function setup() {
	const previous = readFileSync(file);
	console.log(
		"Create a new public profile. Press Enter to skip optional fields.",
	);
	console.log(
		"The new profile starts with empty experience, education and manual project lists.",
	);
	console.log(
		"Your current portfolio.json stays unchanged until you confirm.\n",
	);

	const name = await ask("Display name", true);
	const role = await ask("Professional role", true);
	const bio = await ask("Short bio", true);
	const location = await ask("Location (optional)");
	const email = await ask("Public email (optional)");
	const websiteUrl = await ask("Website URL (optional)");
	const linkedinUrl = await ask("LinkedIn URL (optional)");
	const username = await ask(
		"GitHub username to show public repositories (optional)",
	);
	const skillNames = await ask("Skills separated by commas (optional)");
	const resumePath = await ask(
		"PDF path under public, e.g. /documents/cv.pdf (optional)",
	);
	const names = skillNames
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);

	const config = validatePortfolio({
		schemaVersion: 1,
		profile: { name, role, bio, ...(location && { location }) },
		contact: {
			...(email && { email }),
			...(websiteUrl && { websiteUrl }),
			...(linkedinUrl && { linkedinUrl }),
		},
		resumePath: resumePath || null,
		github: {
			loadProjects: Boolean(username),
			username,
			excludedRepositories: [],
		},
		skills: [...new Set(names)].map((name, index) => ({
			id: "skill-" + (index + 1),
			name,
			category: "Skills",
		})),
		experience: [],
		education: [],
		projects: [],
	});

	console.log("\n" + JSON.stringify(config, null, 2));
	console.log(
		"All files in public/ remain accessible when deployed, including unused files.",
	);
	const confirmation = await ask(
		"Type SAVE to back up and replace portfolio.json. Press Enter to cancel.",
	);
	if (confirmation !== "SAVE") {
		console.log("Cancelled. No changes written.");
		return;
	}

	saveProfile(previous, config);
	console.log("Profile saved. Run npm run dev to preview it.");
}

try {
	await setup();
} catch (error) {
	console.error("Setup stopped. " + error.message);
	process.exitCode = 1;
} finally {
	reader.close();
}
