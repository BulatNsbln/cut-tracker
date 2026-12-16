# Cut Tracker

A local dashboard for a long weight cut. It answers three questions at a glance: how far along the goal you are, whether you are keeping your calorie deficit, and whether you are eating enough protein and fibre while you lose.

The site runs on your own computer and reads plain files from the `data/` folder in the project. Git ignores that folder, so your data never goes into the repository.

## What it shows

- **Path to the goal:** kilograms lost, progress against the plan, the next milestone and a forecast at your current pace.
- **Deficit streak:** days in a row with a deficit. One slip a week is forgiven, so a single bad day does not wipe out a month.
- **Weight and plan:** a daily weight estimate. Each weigh-in resets the line, and between weigh-ins it moves by the logged deficit (7,700 kcal per kg), so it works with a scale you use every few months.
- **Eaten and burned:** a stock-style chart with one line for calories eaten and one for calories burned, the gap shaded green for a deficit and orange for a surplus. Switch between a week, a month, 3 months, 6 months and a year; 6 months and a year show one point per week. Move along the chart to read any day, click to pin it.
- **Deficit level:** one line for the daily deficit (burned minus eaten) around zero, with the green-day line for reference and the same period switch.
- **Deficit by day:** a calendar of months, one square per day.
- **Protein and fibre:** how often you hit your daily targets over the last four weeks.
- **Total deficit** and **recent weeks**.
- **Settings:** goal by date or by pace (with a 0.5–1% of body weight per week "green zone"), daily targets, data folder, language and theme.
- **First launch:** a three-step setup when there is no `settings.json` yet.

The interface is in English, or in Russian when the browser asks for Russian. You can pin a language in Settings.

The site is light or dark to match the system. Settings can pin either one; the choice is kept in a cookie, so each device remembers its own.

## Quick start

Requires Node.js 22.18 or newer and [pnpm](https://pnpm.io) (`corepack enable` picks up the version pinned in `package.json`).

```sh
git clone https://github.com/BulatNsbln/cut-tracker.git
cd cut-tracker
pnpm install
pnpm dev
```

`pnpm dev` generates about six months of demo data in `./demo-data` (ignored by git) and opens the dashboard on it at http://localhost:5173.

### With your own data

```sh
pnpm build
pnpm start          # http://localhost:3000
```

By default the site reads `data/` in the project root. It is listed in `.gitignore`, so nothing in it is committed. To use another folder, copy `.env.example` to `.env` and set `DATA_DIR`, or pass it inline:

```sh
DATA_DIR=~/Documents/cut-data pnpm start
DATA_DIR=~/Documents/cut-data pnpm dev:data   # dev server on real data
```

If the folder has no `settings.json`, the site opens the first-launch setup and creates it.

`pnpm start` serves on http://localhost:3000. Set `PORT` to change the port, and `ORIGIN` if you open the site from another address (for example another device on your network), or forms will be rejected.

## Data folder

```
data/
├── settings.json        goal history, daily targets, language (the site writes it)
├── weights.csv          weigh-ins (the site appends to it)
├── food/
│   └── 2026-12-15.json  one file per day from the food diary
└── health/
    └── 2026-12-15.json  one file per day from Apple Health
```

**`food/YYYY-MM-DD.json`**: the day's totals. `protein`, `fiber`, `fibre` and `calories` are accepted as aliases, and the date can come from the file name.

```json
{ "date": "2026-12-15", "kcal": 1850, "proteinG": 118, "fiberG": 24 }
```

**`health/YYYY-MM-DD.json`**: energy burned. When `totalKcal` is missing it is `activeKcal + basalKcal`. On days without a health file the site uses the average of the last 14 known days.

```json
{ "date": "2026-12-15", "activeKcal": 520, "basalKcal": 1840, "steps": 9300 }
```

**`weights.csv`**: `date,weight_kg,waist_cm`. The header is optional, waist is optional, and `;` with decimal commas also works.

```csv
date,weight_kg,waist_cm
2026-06-11,99.2,104
2026-10-15,92.0,
```

**`settings.json`**: edit it in Settings, or by hand while the site is stopped.

```json
{
	"version": 1,
	"goals": [
		{
			"from": "2026-06-11",
			"startWeightKg": 99,
			"targetWeightKg": 73,
			"targetDate": "2027-07-13",
			"mode": "date"
		}
	],
	"targets": {
		"proteinG": { "mode": "recommended", "value": 115 },
		"fiberG": { "mode": "recommended", "value": 23 },
		"greenDayKcal": { "mode": "recommended", "value": 300 }
	},
	"locale": "auto"
}
```

A new goal is appended with today's date, so the plan line changes from that day on and the past stays as it was. Recommended targets are 1.6 g of protein per kg of goal weight and 14 g of fibre per 1,000 kcal eaten.

How daily food totals get from the food diary into `food/` is still being decided. Any tool that writes one JSON file per day in the format above will work.

## Stack

- [SvelteKit](https://svelte.dev/docs/kit) with Svelte 5 runes and TypeScript, scaffolded with the official [`sv create`](https://github.com/sveltejs/cli) (minimal template with ESLint, Prettier, Vitest and `adapter-node`).
- [Feature-Sliced Design](https://feature-sliced.design), checked by [Steiger](https://github.com/feature-sliced/steiger).
- No database and no client-side storage: SvelteKit server loads and form actions read and write the data folder.

### Structure

```
src/
├── routes/      SvelteKit routes, kept thin: they call page loads and actions
├── app/         global styles, favicon
├── pages/       dashboard, settings, welcome (UI + server load/actions)
├── widgets/     dashboard cards: goal progress, streak, weight chart, calendar…
├── features/    log a weigh-in, set a goal, set targets, switch language, switch theme
├── entities/    profile (settings, goals, targets), day-log (food + health), weigh-in
└── shared/      date and number helpers, i18n, data-folder access, UI kit
```

Each slice exposes `index.ts` for code that can run anywhere and `index.server.ts` for server-only code. Imports go through aliases in `package.json` (`#entities/profile`, `#entities/profile/server`, …).

### Scripts

| Script           | What it does                             |
| ---------------- | ---------------------------------------- |
| `pnpm dev`       | Dev server on demo data                  |
| `pnpm dev:data`  | Dev server on `./data` or `DATA_DIR`     |
| `pnpm build`     | Production build into `build/`           |
| `pnpm start`     | Run the build (reads `.env` if present)  |
| `pnpm demo-data` | Regenerate `./demo-data`                 |
| `pnpm check`     | Type check (svelte-check)                |
| `pnpm lint`      | Prettier, ESLint and Steiger (FSD rules) |
| `pnpm test`      | Unit tests (Vitest)                      |

## Contributing

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `feat(dashboard): …`, `fix(settings): …`, `chore: …`. Run `pnpm check && pnpm lint && pnpm test` before pushing.
