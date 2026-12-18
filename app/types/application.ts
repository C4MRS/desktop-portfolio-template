export type ApplicationId =
	| "files"
	| "terminal"
	| "projects"
	| "about"
	| "experience"
	| "education"
	| "skills"
	| "contact"
	| "resume"
	| "settings"
	| "pdf";

export interface ApplicationLaunchRequest {
	appId: ApplicationId;
	path?: string;
}
