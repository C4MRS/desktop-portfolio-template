# Security

## Report a vulnerability

On the GitHub repository, open **Security** and choose **Report a vulnerability** if available. If private reporting is unavailable, ask the maintainers for a private channel in a new issue. Keep that request free of sensitive details.

In the private report, include the affected version or commit, the impact and a minimal way to reproduce the issue using fictional data. Remove credentials, private URLs, contact details and personal documents from any attachments.

## Protect your profile

Treat the entire contents of `portfolio.json` and `public/` as public. Files can be downloaded directly even if a link is hidden. Remove unused files and check document metadata before deploying. The built-in GitHub integration only needs a public username.

Setup writes the previous profile to `.portfolio-backups/`. Keep backups local and outside shared archives. If a secret was exposed, revoke or rotate it promptly and check any published builds and repository history.
