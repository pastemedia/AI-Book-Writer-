# Security and sensitive data

Books, uploaded assets, and proofs are private to their author accounts. Deploy with HTTPS and keep the SQLite data directory outside the web root.

Do not place API keys, access tokens, private manuscripts, or personal information in issues, pull requests, sample prompts, or committed files.

Configure credentials in the deployment environment. Keep development and preview settings out of production, and back up SQLite data in a location with restricted access.

## Report a concern

If GitHub private vulnerability reporting is enabled for this repository, use the **Security → Report a vulnerability** option. Otherwise, open an issue requesting a private reporting channel without including exploit details, secrets, or personal information. A dedicated private contact and response-time policy have not yet been established.

If a credential is exposed, revoke or rotate it through the relevant provider; removing it from a file alone does not invalidate it.
