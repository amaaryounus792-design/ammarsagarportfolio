# Ammar Sagar Portfolio

React portfolio with a Node API. In local development, the API automatically starts a persistent embedded PostgreSQL database; no database server, URL or `.env` setup is required. The browser never connects directly to the database.

## Run on Windows

PowerShell may block the `npm.ps1` shim under the machine's script policy. Do not weaken that policy. Run these commands instead:

```powershell
npm.cmd install
npm.cmd run dev
```

Or double-click `install.cmd` once to install packages, then `run-dev.cmd` to launch both services. Open `http://127.0.0.1:5173`; the admin panel is at `/admin1212`.

The local admin login is:

- Username: `admin`
- Password: `admin`

The development API binds to localhost only. Change these credentials before exposing any deployment to a network.

## Local database

- Embedded PostgreSQL data persists in `.data/postgres`.
- Uploaded files persist under `uploads/`.
- The server applies `server/migrations/001_initial.sql` automatically at startup.
- `npm.cmd run db:migrate` can apply the migration manually when the dev server is stopped.

## Optional external PostgreSQL

To use a separate PostgreSQL server, create `.env` from `.env.example` and set `DATABASE_URL`. The API applies the schema on startup. For production, also set a strong `SESSION_SECRET`, `ADMIN_USERNAME` and bcrypt `ADMIN_PASSWORD_HASH`; never use the local `admin/admin` defaults in production. Generate a hash with `npm.cmd run admin:hash`, which reads the password without echoing it.

The API uses HTTP-only session cookies; content edits, media uploads, and contact inbox access require admin authentication. Public visitors can only submit contact messages and read published content.

## Contact form email

The contact form sends email through EmailJS and also stores each submission in the portfolio inbox. Its EmailJS service ID, template ID, and public key are configured in `src/components/DynamicPublicSections.jsx`; the public key is intended for browser use.

Configure the EmailJS template to send to your inbox and use these template variables: `from_name`, `from_email`, `reply_to`, `subject`, and `message`. Add your deployed site domain to the allowed domains in EmailJS (and `localhost` for local testing). Do not put an EmailJS private key in frontend code.

## Production

Build and serve the frontend/API with:

```powershell
npm.cmd run build
$env:NODE_ENV = 'production'
npm.cmd start
```

Keep PostgreSQL connection details and admin/session secrets in the hosting provider's secret manager. Use HTTPS for deployed sites.
