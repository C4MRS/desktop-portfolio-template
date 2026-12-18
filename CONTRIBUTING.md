# Contributing to PortfolioOS

For help with your own profile, see the [customization guide](docs/customization.md). Report bugs with the smallest fictional profile that reproduces the issue. For security concerns, follow [the private reporting instructions](SECURITY.md).

## Develop locally

Use Node.js 24 and npm. Create a branch for your change, then run `npm ci` and `npm run dev`. Keep personal edits to `portfolio.json` and `public/` out of contributions.

- When changing a profile field, update the [schema](app/lib/portfolio/schema.mts), the sample data and the customization guide together.
- Add a test for the behavior you change. Use fixtures so that tests work with a personalized portfolio and with the demo.
- For interface changes, check keyboard access and a phone-sized viewport.

## Check a change

Run these commands from the repository root.

```sh
npm run validate:portfolio
npm run lint
npm run typecheck
npm test
npm run build
```

Use `npm start` to [check the production build](docs/deployment.md#smoke-test). In your pull request, describe the change and which checks you ran. Remove personal data from logs and screenshots.

## Prepare a reusable release

Review the tracked files, the PDF metadata and the Git history before making any repository public. Check that the demo works without credentials. Preserve the [MIT license](LICENSE).

To package only the tracked files at the current commit, run this from a clean checkout.

```sh
git archive --format=zip --prefix=desktop-portfolio/ --output=../desktop-portfolio-template.zip "HEAD^{tree}"
```

Extract the archive into an empty directory and follow the [quick start](README.md#try-the-demo). The archive omits Git history but includes all tracked files. If earlier commits contain private information, keep the original repository private and start a fresh repository from the reviewed export.
