# Customize PortfolioOS

[Back to the README](../README.md) · [Deployment](deployment.md)

## Choose a starting point

Run `npm run setup` for a new profile. It collects the basics, public contact details, skills and an optional GitHub account or PDF. The command displays the proposed JSON before writing. It leaves the original untouched on cancellation or invalid input.

For later edits, open [portfolio.json](../portfolio.json). Keep `schemaVersion` at `1`. Run `npm run validate:portfolio` after editing. The [schema](../app/lib/portfolio/schema.mts) checks field names, values and IDs.

### Minimal profile

This complete example needs no external services or PDF.

```json
{
  "schemaVersion": 1,
  "profile": {
    "name": "Alex Example",
    "role": "Frontend developer",
    "bio": "I build multilingual web applications."
  },
  "contact": {},
  "resumePath": null,
  "github": {
    "loadProjects": false,
    "username": "",
    "excludedRepositories": []
  },
  "skills": [],
  "experience": [],
  "education": [],
  "projects": []
}
```

## Fill in each section

| Field | What visitors see |
| --- | --- |
| `profile` | About Me shows `name`, `role`, `bio` and optional `location` and `avatarUrl`. The browser title uses your name and role. |
| `contact` | Add any combination of `email`, `websiteUrl` and `linkedinUrl`. The GitHub link comes from `github.username`. |
| `skills` | Each entry has `id`, `name` and `category`. Skills with the same category appear together. |
| `experience` | Each entry has `id`, `role`, `company`, `startDate` and `description`. Optional fields are `location`, `endDate` and `technologies`. |
| `education` | Each entry has `id`, `institution`, `degree` and `startDate`. Optional fields are `field`, `endDate` and `description`. |

Use unique IDs within each list. Dates are strings such as `"2025"`. Omit `endDate` for an ongoing position. Remove unused optional fields. Use full HTTP or HTTPS addresses for external websites.

## Projects

### Load public repositories

Set the `github` object to the following shape. Replace `octocat` with your username, without an @ sign. Use repository names in the exclusion list.

```json
{
  "loadProjects": true,
  "username": "octocat",
  "excludedRepositories": ["hello-world"]
}
```

The account's profile repository is excluded automatically. Exclusions ignore case. Remove unused sample entries from `projects`. The desktop, file explorer and terminal share one project source. If GitHub is unavailable, the Projects app offers **Refresh** and local files remain searchable.

### List projects manually

Set `github.loadProjects` to `false`. Keep a username to show a GitHub contact link, or use `""` to omit it. Add entries like this one inside the `projects` array.

```json
{
  "id": "reading-list",
  "name": "Reading List",
  "description": "A shared reading list for a book club.",
  "technologies": ["React", "TypeScript"],
  "liveUrl": "https://example.com/reading-list"
}
```

Use lowercase letters, digits and single hyphens in project IDs. Each ID becomes a folder name. Optional details include `longDescription`, `repositoryUrl`, `liveUrl` and `stars`. Set `featured` to `true` for a Featured label. Set `imageUrl` to a public path or HTTP(S) URL to show an image in the project details.

## Avatar and résumé

- For an avatar, put the image in `public/images/` and set `profile.avatarUrl` to a path such as `/images/avatar.jpg`. A full HTTP or HTTPS image URL also works.
- For a résumé, place a PDF in `public/documents/` and set `resumePath` to a path such as `/documents/cv.pdf`. The desktop shortcut stays **Resume.pdf**.
- To remove the résumé shortcut, set `resumePath` to `null`. Delete any PDF you do not want served from `public/`. Hiding the shortcut leaves the file accessible by URL.

After changing a local file, rebuild and redeploy. A publicly accessible repository may retain earlier versions of files in its history.

## Restore an earlier profile

Setup prints the backup filename when you save. Copy that file over `portfolio.json` in the project root and run `npm run validate:portfolio`. Backups contain only JSON. Keep your own copies of images and documents outside the public directory.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Setup stops before saving | Check the field path printed in the error. Correct the answer and rerun setup. |
| Validation reports a missing file | Confirm filename case and the path under `public/`. Leave `public` out of the JSON path. |
| GitHub projects look out of date | Check exclusions and allow for the one-hour cache. Refresh retries the request using the same server cache. |
| A profile change is missing in production | Build and deploy the latest configuration and assets together. |

## Set the initial desktop appearance

Add an optional `appearance` object at the top level of `portfolio.json`. Set only the fields you want to change. Each visitor's saved preferences take precedence on their device. Existing profiles keep the original defaults.

```json
{
  "theme": "light",
  "wallpaper": "sunset",
  "accentColor": "violet",
  "textColor": "auto",
  "folderColor": "accent",
  "folderOpacity": 0.18,
  "animationsEnabled": true
}
```

Choose `dark` or `light` and a wallpaper from `aurora`, `midnight`, `sunset` or `minimal`. Available colors are `slate`, `blue`, `violet`, `emerald`, `rose`, `amber`, `black` and `white`. Use `auto` for text that adapts to the theme or `accent` for folders that follow the accent. Folder opacity ranges from 0.08 to 0.5. Check contrast in both themes before publishing.
