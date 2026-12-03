# Rexus

A full-stack starter kit for [Laravel for Rust](https://laravel.com/rust/docs) with an Inertia + Svelte 5 + TypeScript + Tailwind CSS frontend, and a hand-written Svelte 5 port of [shadcn/ui](https://ui.shadcn.com) (new-york-v4).

The UI kit uses no component library: no shadcn-svelte, no bits-ui, no Radix port. Every component, along with the behaviour Radix, recharts and friends provide in React, is written by hand. Each example and block was checked pixel by pixel against ui.shadcn.com in light and dark mode.

## What's inside

- **Backend:** Laravel for Rust 0.1 with PostgreSQL, Redis and SQS support, sessions, cache, queues and migrations.
- **Frontend:** Inertia v3, Svelte 5 (runes), TypeScript, Tailwind CSS 4, Vite Plus.
- **60 shadcn/ui components** in `resources/svelte/components/ui/`: accordion, dialog, dropdown-menu, select, combobox, calendar, carousel, chart, sidebar, sonner, table (with a data-table composable), the chat set (attachment, bubble, marker, message, message-scroller) and more. They keep shadcn's `data-slot` names, variants and Radix's `data-state` / ARIA attributes and keyboard interactions.
- **Hand-written primitives** in `resources/svelte/components/core/`: portal, menu, a recharts-compatible chart engine built on `d3-scale` and `d3-shape`, and the message scroller. Overlay behaviour (positioning, focus trap, dismiss, scroll lock, presence) lives in `resources/svelte/composables/`.
- **253 demos and 97 blocks** (dashboard, sidebars, login, signup, charts), browsable at `/demo` and `/components`.
- **Icons** from lucide and Tabler, inlined in `ui/icon/icons.ts`, with no runtime dependency.
- **Agent skills** in `.agents/skills/` and `AGENTS.md`, so AI coding agents follow the project's conventions.

## Requirements

- Rust 1.99 or later
- Node.js 22.18+, 24.11+ or 26+, and pnpm 11
- PostgreSQL (or SQLite / MySQL, see below); Redis is optional
- The [Laravel CLI](https://laravel.com/rust/docs/installation) (optional: every `laravel <command>` also runs as `cargo run -- <command>`)

## Getting started

```shell
git clone https://github.com/azamrizki/rexus.git
cd rexus
pnpm install
cp .env.example .env
laravel key:generate
laravel migrate
laravel dev
```

`laravel dev` starts the web server, a queue worker and Vite together (`pnpm run dev` does the same without the CLI). Open `http://127.0.0.1:8000`.

By default `.env` points at a local PostgreSQL database named `laravel`. To use SQLite or MySQL, replace the `database-postgres` feature of `laravel-rust` in `Cargo.toml` with `database-sqlite` or `database-mysql`, and change `DB_CONNECTION` and `DATABASE_URL` in `.env`.

## Pages

| Route | Shows |
| --- | --- |
| `/` | empty starter dashboard inside the app layout |
| `/demo` | demo dashboard with the gallery of every demo |
| `/components` | the component showcase; `/components?example=<id>` renders one example or block alone (`button-demo`, `sidebar-07`, ...) |
| `/welcome` | the framework's welcome page |
| `/auth/login` | login page (display only) |

## Using the components

```svelte
<script lang="ts">
    import { Button } from '@/svelte/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle } from '@/svelte/components/ui/card';
    import { Icon } from '@/svelte/components/ui/icon';
</script>

<Card class="w-80">
    <CardHeader>
        <CardTitle>Hello</CardTitle>
    </CardHeader>
    <CardContent>
        <Button variant="outline"><Icon name="plus" /> Add</Button>
    </CardContent>
</Card>
```

Props follow shadcn and Radix (`variant`, `size`, `open`, `defaultValue`, `onOpenChange`, ...), with `class` instead of `className` and a `child` snippet instead of `asChild`. Each component's styles live in `resources/assets/css/components/ui/<name>.css` inside `@layer components`, so your own utility classes override them.

To add an icon, run `node scripts/icons.mjs <Name>...` (for example `ChevronDownIcon` or `tabler:git-branch`).

## Project layout

```
src/                         Rust application: app.rs, routes/, http/handlers/, models/, config/, console/
database/migrations/         migrations
resources/svelte/
├── components/ui/           shadcn/ui components, one folder per component
├── components/core/         primitives the ui components are built on
├── components/demo/         one demo per shadcn example
├── composables/             shared runes (popper, focus scope, dismissable layer, ...)
├── layouts/                 AppLayout.svelte and its sidebar and top bar in included/
└── pages/                   Inertia pages; pages/demo/ holds the blocks
resources/assets/css/        Tailwind entry and one CSS file per component
tests/                       feature tests
```

## Commands

| Task | Command |
| --- | --- |
| Run the tests | `cargo test` |
| Lint and format Rust | `cargo clippy --all-targets`, `cargo fmt` |
| Typecheck the frontend | `pnpm run types:check` |
| Lint and format the frontend | `pnpm run check` / `pnpm run check:fix` |
| Build the assets | `pnpm run build` (or `pnpm run build:ssr`) |
| List routes and commands | `laravel route:list`, `laravel list` |

## Credits

- [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT): the design, class strings and examples this kit ports.
- [Radix UI](https://www.radix-ui.com) (MIT): the behaviour and accessibility model the components reproduce.
- [Recharts](https://recharts.org) (MIT): the chart API the chart primitives reimplement.
- [Lucide](https://lucide.dev) (ISC) and [Tabler Icons](https://tabler.io/icons) (MIT): icons.
- [Laravel for Rust](https://laravel.com/rust/docs) (MIT): the application skeleton.

## License

Rexus is open-source software licensed under the [MIT license](LICENSE.md).
