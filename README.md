# PRU16 Operations Management Dashboard

A web dashboard for planning, tracking and reporting PH's PRU16 (16th Malaysian General Election) operations. The interface is in Bahasa Malaysia.

> **Confidential.** This project contains internal campaign planning data. Keep the repository private and limit access to authorised people.

## Features

| Module | What it does |
|---|---|
| Dashboard | Overall status, progress by division, upcoming deadlines, recent activity |
| Operations (*Operasi*) | Browse, create and edit operations; update status and progress |
| Programmes (*Program & Aktiviti*) | Record programmes and field activities |
| Field reports (*Laporan Lapangan*) | Submit and review reports from the ground |
| KPI monitoring (*Pemantauan KPI*) | Set targets and record achievement |
| Social media (*Media Sosial*) | Manually log posts, reach, impressions and engagement |
| Analytics (*Analitik*) | Performance charts and summaries by division |
| Reports (*Laporan*) | Executive, KPI, division and monthly reports; CSV export for operations and KPIs |
| Notifications, users, settings | System alerts, user profile editing, system information |

The seed data holds 32 operations across four divisions: Field, Media, Public Policy, and Politics & Administration.

## Tech stack

- HTML, CSS and vanilla JavaScript (no build step)
- [Supabase](https://supabase.com) for PostgreSQL and authentication
- [Chart.js](https://www.chartjs.org) for charts

## Project structure

`index.html` expects this layout:

```
.
├── index.html                 # UI, routing and page logic
├── css/
│   └── styles.css
├── js/
│   ├── supabase-database.js   # Data layer used by the app
│   ├── database.js            # Older localStorage version (not loaded)
│   └── seed-data.js           # Seed data for the localStorage version (not loaded)
├── supabase-migration.sql     # Tables, access policies and seed data
└── supabase-setup.sh          # Creates the initial user accounts
```

## Getting started

### Prerequisites

- A Supabase project
- `bash`, `curl` and `python3` (for the user setup script)
- Any static file server

### 1. Create the database

Open the Supabase **SQL Editor** and run `supabase-migration.sql`. Re-running it does not duplicate tables or operations, but it does add the three startup notifications again.

### 2. Configure the app

In `js/supabase-database.js`, set your project URL and **publishable** key:

```js
this.supabaseUrl = 'https://YOUR_PROJECT.supabase.co';
this.supabaseKey = 'YOUR_PUBLISHABLE_KEY';
```

### 3. Create users

Edit `supabase-setup.sh` to set your project URL and your own strong passwords. Supply the secret key through an environment variable, not in the file:

```bash
# in supabase-setup.sh
SERVICE_KEY="${SUPABASE_SERVICE_KEY:?Set SUPABASE_SERVICE_KEY}"
```

```bash
read -rs SUPABASE_SERVICE_KEY && export SUPABASE_SERVICE_KEY
bash supabase-setup.sh
```

Users sign in with a username. The app turns it into `username@ph.gov.my` for Supabase Auth, so accounts must follow that email format.

### 4. Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Roles

`super_admin`, `leadership`, `project_owner`, `operator` and `administrator`.

The Users page shows an intended permission matrix, but **these permissions are not yet enforced**. Treat every account that can sign in as having broad access to the data.

## Before production use

- [ ] Rotate any secret key that has been stored in a file or committed to Git
- [ ] Replace all default passwords
- [ ] Disable public sign-ups in Supabase Auth
- [ ] Enforce role permissions with Row Level Security policies, especially on `profiles`
- [ ] Review the application for input escaping and security issues

## Known limitations

- Evidence upload is not implemented (the upload button has no handler).
- Changes by other users are not pushed live; reload or navigate to see them.
- Social media figures are entered by hand and are not verified against any platform.
- Deleting a user removes the profile only, not the Supabase Auth account.
