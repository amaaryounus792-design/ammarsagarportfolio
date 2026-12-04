# Local PostgreSQL launch verification

- Embedded PostgreSQL started without an external server, URL or environment file.
- The initial migration and profile seed ran automatically.
- Admin sign-in with local development credentials succeeded; cookie session check and logout both succeeded.
- Unauthenticated contact-inbox access was rejected with HTTP 401.
- Project create/list/delete was verified earlier through the authenticated API; the published project was visible publicly and disappeared after deletion.
- Supabase SDK references are absent from app source and package manifests.
- Vite production build and Node syntax checks pass.
- Production dependency audit reports zero vulnerabilities.
- PowerShell's `npm.ps1` policy issue is avoided by using `npm.cmd` or `run-dev.cmd`; no execution-policy changes are needed.
