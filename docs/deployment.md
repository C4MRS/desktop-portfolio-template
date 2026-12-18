# Deploy PortfolioOS

[Back to the README](../README.md) · [Customize your profile](customization.md)

Use Node.js 24 and a host that runs Next.js route handlers. The portfolio reads its JSON during the build and requests remote projects through `/api/github/projects` at runtime. No GitHub token or environment file is required.

## Before deployment

1. Review `portfolio.json` and every file in `public/`. Check PDF metadata and remove old documents.
2. Run `npm ci`, `npm run validate:portfolio`, `npm test` and `npm run build`.
3. If you enabled GitHub projects, confirm that your chosen account and exclusions are correct. Verify the API on the running site.

## Vercel

1. Push your personalized copy to a repository you control.
2. [Import the repository into Vercel](https://vercel.com/docs/getting-started-with-vercel/import). Select the folder containing `package.json` and the Next.js preset.
3. Use Node.js 24 and the build command `npm run build`. Leave the output directory at its framework default.
4. Review the preview deployment before attaching a public domain.

## Docker Compose

With Docker and the Compose plugin installed, open the repository root and run the following command.

```sh
docker compose up --build -d
```

Open [localhost:3000](http://localhost:3000). Use `docker compose logs portfolio-os` to inspect startup and `docker compose down` to stop the service. Compose publishes port 3000 on the host. Change the mapping to `127.0.0.1:3000:3000` for a loopback-only service behind a local reverse proxy.

The [Dockerfile](../Dockerfile) builds the standalone server and copies the static assets and public files into a non-root runtime image. The [build context](../.dockerignore) excludes local settings, backups, Git history and installed dependencies.

## Node.js or a VPS

```sh
npm ci
npm run build
npm start
```

The start command prepares the asset folders and launches the [Next.js standalone server](https://nextjs.org/docs/app/api-reference/config/next-config-js/output). To bind locally on a Linux VPS, use `HOSTNAME=127.0.0.1 PORT=3000 npm start`. Route public traffic to that address through your HTTPS reverse proxy.

## Netlify

Netlify documents [support for Next.js route handlers and Cache Components](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/). Import your repository and keep automatic Next.js detection enabled. Use Node.js 24 and `npm run build`. Netlify Build with the Next.js adapter has been tested locally, including server function packaging. Verify the API on the deployed preview before attaching a domain.

## Smoke test

- Open About Me on desktop and mobile. Check the browser title, profile and contact links.
- Open Projects. In GitHub mode, compare the results with the intended public repositories. In manual mode, the API returns an empty list and the UI reads the local project list.
- Open the résumé and verify the download, or confirm that the shortcut is absent when `resumePath` is `null`.
- Open the terminal, enter `about` and check that the displayed profile matches About Me.
