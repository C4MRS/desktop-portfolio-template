# PortfolioOS

A developer portfolio that works like a desktop. Visitors can open apps, browse project folders, read a résumé or type `about` in the built-in terminal. The same profile powers the desktop and mobile layouts.

**[Customize your profile](docs/customization.md)** · **[Deploy your site](docs/deployment.md)** · **[Contribute](CONTRIBUTING.md)**

## Start your own portfolio

[Use this GitHub template](https://github.com/C4MRS/desktop-portfolio-template/generate) · [Deploy the demo to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FC4MRS%2Fdesktop-portfolio-template) · [Deploy the demo to Netlify](https://app.netlify.com/start/deploy?repository=https%3A%2F%2Fgithub.com%2FC4MRS%2Fdesktop-portfolio-template)

These deploy links start with fictional data. To publish your own profile, first create a copy, customize it and import your repository in your hosting dashboard. Keep the Next.js server enabled for live GitHub projects.

## Try the demo

Use Node.js 24 and npm. Download the source ZIP and extract it, or choose **Use this template** on GitHub. Open a terminal in the folder containing `package.json`.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Double-click **About Me**, try **Projects** or open the terminal from the dock and type `help`. On a phone, use the bottom navigation. The sample profile, résumé and project data are fictional. The demo needs no account or API token.

## Create your profile

Stop the development server with Ctrl+C. Run the setup command in your own copy.

```sh
npm run setup
```

1. Enter your display name, role and bio. The other fields are optional.
2. Enter a GitHub username to load public projects, or leave it blank to add projects manually.
3. Review the generated profile. Type `SAVE` to replace [portfolio.json](portfolio.json). Press Enter to cancel.
4. Run `npm run dev` to preview the result.

Setup creates a new profile with empty experience, education and manual project lists. It saves the previous JSON under `.portfolio-backups/`. To update an existing profile without resetting the lists, edit the JSON directly. The [customization guide](docs/customization.md) includes examples and a restore procedure.

**Before publishing**, review the entire JSON and every file in `public/`, including unused documents. Remove the sample résumé or replace it with a PDF you want to share. Check the author and other embedded metadata. Never put tokens or private notes in these files.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run validate:portfolio` | Check the profile and local file paths. Runs automatically before development and production builds. |
| `npm run lint` | Check source files with ESLint. |
| `npm run typecheck` | Check TypeScript types. |
| `npm test` | Run the Vitest suite. |
| `npm run build` | Build the Next.js app and its server. |
| `npm start` | Serve the production build with its public files and static assets. |

## How it works

The template uses Next.js, React, TypeScript, Tailwind CSS and Zustand. [The data layer](app/lib/portfolio/portfolioRepository.ts) reads the profile from one file. When enabled, [the GitHub route](app/api/github/projects/route.ts) retrieves public repositories on demand and caches them for one hour per account and exclusion list.

Deploy using [Vercel, Docker or Node.js](docs/deployment.md). The GitHub route needs a server runtime. Rebuild after changing profile data or assets.

## Project information

- [Contribution and release checks](CONTRIBUTING.md)
- [Reporting a security issue](SECURITY.md)
- [MIT License](LICENSE) · Copyright © 2026 C4MRS
