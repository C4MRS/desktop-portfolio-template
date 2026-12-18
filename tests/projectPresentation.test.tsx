import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import ProjectCard from "@/app/components/applications/projects/ProjectCard";
import ProjectDetails from "@/app/components/applications/projects/ProjectDetails";

const project = {
	id: "atlas",
	name: "Atlas",
	description: "A hiking map",
	technologies: ["TypeScript", "CSS"],
};

it("labels featured cards without hiding technologies", () => {
	render(
		<ProjectCard project={{ ...project, featured: true }} onOpen={() => {}} />,
	);
	expect(screen.getByText("Featured")).toBeInTheDocument();
	expect(screen.getByText("TypeScript")).toBeInTheDocument();
	expect(screen.getByText("CSS")).toBeInTheDocument();
});

it("only shows a configured project image and label in the detail view", () => {
	const { rerender } = render(
		<ProjectDetails project={project} onBack={() => {}} />,
	);
	expect(screen.queryByRole("img")).not.toBeInTheDocument();
	expect(screen.queryByText("Featured")).not.toBeInTheDocument();
	rerender(
		<ProjectDetails
			project={{ ...project, featured: true, imageUrl: "/images/map.png" }}
			onBack={() => {}}
		/>,
	);
	expect(screen.getByText("Featured")).toBeInTheDocument();
	expect(screen.getByRole("img", { name: "Atlas preview" })).toHaveAttribute(
		"src",
		"/images/map.png",
	);
});
