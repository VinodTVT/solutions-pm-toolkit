# Solutions PM Toolkit

**A local-first portfolio, risk & resource command center for senior project managers running solutions delivery.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-new--york-18181B?logo=shadcnui)](https://ui.shadcn.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981.svg)](LICENSE)

This is a hands-on working tool — not a demo. It runs in your browser, keeps every byte of data
on your machine, and is built around the five-phase solutions delivery lifecycle that most
delivery organizations actually run: **Discovery → Design → Build → Deploy → Optimize**, each
phase closed by a hard gate.

## What's inside

| Module | What it does |
| --- | --- |
| **Dashboard** | Portfolio KPIs (active projects, budget, consumption, open risks), status donut, budget-vs-spend chart, upcoming milestones, highest-severity risks and a portfolio health table |
| **Projects** | Full CRUD with search & status filters, progress, phase, budget/spend, health notes — plus a detail drawer with milestones, linked risks and assigned resources |
| **Timeline** | Gantt-style delivery timeline with progress-filled bars, milestone diamonds, a today marker and a legend |
| **Risk Register** | 5×5 probability-impact heat map (click a cell to filter the register), P×I severity scoring, categories, owners, mitigations, review dates and status tracking |
| **Resources** | Team capacity, project allocations, utilization bars with over-allocation warnings |
| **Methodology** | The full Solutions Delivery Lifecycle reference: objectives, key activities, artifacts, gate exit criteria and classic watch-outs per phase |
| **Case Studies** | Illustrative end-to-end delivery walkthroughs mapped to the lifecycle (clearly marked as samples to replace with your own) |
| **About & Profile** | Your details, skills and certifications — editable in place, persisted locally |

### Screenshots

| Dashboard | Risk Register |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Risk Register](docs/screenshots/risk-register.png) |

| Timeline | Resources |
| --- | --- |
| ![Timeline](docs/screenshots/timeline.png) | ![Resources](docs/screenshots/resources.png) |

| Methodology | Dark mode & mobile |
| --- | --- |
| ![Methodology](docs/screenshots/methodology.png) | ![Dark mode](docs/screenshots/dark-mode.png) |

## Design principles

- **Local-first.** All data lives in your browser's `localStorage`. Nothing is sent to any
  server. Export a JSON backup anytime from the Data menu, import it on another machine, reset
  to the sample dataset or clear everything.
- **Fast to start, honest about samples.** The toolkit boots with a clearly-labeled illustrative
  sample portfolio (projects, milestones, risks, resources) so every screen is explorable in
  seconds — then you make it yours.
- **One page, zero friction.** A single-page app with sidebar navigation — no routing, no
  auth setup, no database to provision.
- **Responsive & accessible.** Mobile drawer navigation, keyboard-friendly controls, ARIA
  labels, light/dark themes.

## Getting started

Requires **Node.js 20+** (or Bun / pnpm — any package manager works).

```bash
git clone https://github.com/VinodTVT/solutions-pm-toolkit.git
cd solutions-pm-toolkit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you're running.

### Production build

```bash
npm run build
npm start
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build (type-checked) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint with Next.js core-web-vitals + TypeScript rules |

## Usage notes

- **Your data** — everything you create is stored in `localStorage` under the key
  `solutions-pm-toolkit-v1`. Use the **Data** menu (sidebar) to **export a JSON backup**,
  **import** one, **reset to sample data** or **clear all data**.
- **Profile** — the About & Profile page is editable placeholder content ("Your Name",
  "Your Company", sample certifications). Click into any field to make it yours.
- **Case studies & metrics** — the included case studies are illustrative samples. Replace
  them with your own delivery stories before sharing.

## Tech stack

- **[Next.js 16](https://nextjs.org)** (App Router) + **React 19** + **TypeScript 5**
- **Tailwind CSS 4** with the full **shadcn/ui** (New York) component set
- **Zustand** with `persist` middleware for local-first state
- **Recharts** for portfolio charts, **Framer Motion** for view transitions
- **date-fns**, **lucide-react** icons, **sonner** toasts

## Project structure

```
src/
├── app/                      # App Router entry — single-page client app
│   ├── layout.tsx            # Theme provider, metadata, toaster
│   ├── page.tsx              # Hydration gate + app shell mount
│   └── globals.css           # Design tokens (light/dark, teal accent)
├── components/
│   ├── app-shell.tsx         # Sidebar + header + view switcher + footer
│   ├── views/                # The 8 feature views (dashboard, projects, …)
│   ├── shared/               # Badges, KPI card, data menu, theme toggle
│   └── ui/                   # shadcn/ui component library
├── hooks/                    # use-mobile, use-toast
└── lib/
    ├── types.ts              # Domain model (Project, Risk, Resource, …)
    ├── store.ts              # Zustand store + localStorage persistence
    ├── sample-data.ts        # Illustrative starter dataset
    ├── content.ts            # Methodology phases + case studies
    └── pm-utils.ts           # Formatting, severity scoring, Gantt math
```

## Extending it

Ideas that fit the existing architecture: burn-up and EVM charts (recharts is already wired),
a RAID issues/assumptions/decisions register (mirror `risks` in the store), CSV import for
milestones (parse → `addMilestone`), multiple portfolios (namespace the store), or PWA support
for offline-first use. The Zustand store in `src/lib/store.ts` is the single point of truth —
new entities follow the same pattern as `projects`.

## License

Released under the [MIT License](LICENSE).
