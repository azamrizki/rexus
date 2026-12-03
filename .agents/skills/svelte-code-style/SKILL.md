---
name: svelte-code-style
description: Locks the frontend to Svelte 5 or newer and defines the required Svelte 5 best practices, folder structure, coding style, and comment style. Use whenever creating, editing, or reviewing any file under resources/svelte/ or resources/assets/, adding a frontend dependency, or touching package.json frontend versions.
---

# Svelte Code Style (Svelte 5+)

These rules are mandatory for all frontend code. They sit on top of the `inertia-frontend` skill (Inertia wiring, props, forms) and win over the generic comment guidance in `AGENTS.md` for files under `resources/`. Rust code keeps following `AGENTS.md`.

## Version lock (PATENT RULE — Svelte 5 or newer only)

- The project runs **Svelte 5 or newer**. Anything below Svelte 5 is not accepted: no Svelte 3/4 package, no downgrade, no legacy-mode component.
- Never lower the `svelte` range in `package.json` (currently `^5.59.2`). Raising it, or moving to a newer major once it is stable, is allowed: update this skill in the same change and re-run every check below.
- Before adding a Svelte library, check its peer range with `pnpm view <package> peerDependencies`. Reject it when `svelte` does not include `^5` (or the current major). Do not paper over a mismatch with overrides or `--force`.
- Confirm the installed version with `pnpm list svelte` (must report `5.x` or newer).
- Write every component in **runes mode**. The legacy syntax below is forbidden in new code and must be replaced in any component you touch:

| Legacy (rejected) | Svelte 5 (required) |
| --- | --- |
| implicit `let` reactivity | `$state(...)` |
| `$:` statements | `$derived(...)` / `$derived.by(...)`; `$effect(...)` only as a last resort |
| `export let`, `$$props`, `$$restProps` | `let { ... }: Props = $props()` |
| `on:click`, `createEventDispatcher` | `onclick={...}` attributes and callback props (`onsave`, `onclose`) |
| `<slot>`, `$$slots`, `<svelte:fragment>` | `{#snippet}` + `{@render}` (`children` for the default content) |
| `<svelte:component this={X}>` | `<X />` with a dynamic component variable |
| `<svelte:self>` | import the component into itself |
| `writable` / `readable` stores | classes or objects with `$state` fields in `*.svelte.ts` |
| `use:action` | `{@attach ...}` |
| `class:active={...}` | `class={['base', { active }]}` |
| `new Component({ target })` | `mount(Component, { target })` |

## Svelte 5 best practices

- **`$state`**: only for values the template, a `$derived`, or an `$effect` must react to. Everything else stays a plain `let`/`const`. Use `$state.raw` for large payloads that are replaced, not mutated (API responses, table rows).
- **`$derived`**: compute from state and props with `$derived(expr)` or `$derived.by(() => ...)`, never by writing state inside `$effect`. Keep derived expressions free of side effects.
- **Props can change.** Inertia partial reloads and navigation update props in place, so derive dependent values with `$derived` instead of copying props into `$state` once.
- **`$effect`** is a last resort and must never set state. Use `{@attach}` to drive external libraries (canvas, charts, editors), event handlers for user interactions, and `$inspect` / `$inspect.trace` for debugging. Do not guard effect bodies with browser checks: effects never run during SSR.
- **Two-way props** use `$bindable()` and only when the parent really needs to write back. Otherwise pass a callback prop.
- **Global listeners** use `<svelte:window>` / `<svelte:document>`, not `onMount` + `addEventListener`.
- **`{#each}`** is always keyed by a stable unique id (`{#each rows as row (row.id)}`), never by the index. Do not destructure items you mutate or bind to.
- Use `{#key}` sparingly: it remounts its content.
- **Shared state**: prefer context over module-level state so SSR requests never leak into each other. Use `createContext` (typed) instead of `setContext` / `getContext`. Module-level `$state` is only for truly global, browser-only state.
- **Dynamic CSS values** go through a CSS custom property (`style:--progress={value}`), consumed with `var(--progress)` in the CSS file.
- Async `await` in markup needs `experimental.async`. It is not enabled, so do not use it.

## Folder structure

```
resources/
├── assets/
│   ├── css/
│   │   ├── app.css            # Tailwind entry: @import, @source, @theme tokens, imports below
│   │   ├── tokens.css         # design tokens (colors, radii) when the app grows them
│   │   ├── components/        # one scoped file per component/feature: card.css, table.css, ...
│   │   └── layouts/           # sidebar.css, header.css, login.css, ...
│   ├── images/                # static images imported by components
│   └── js/
│       ├── libs/              # framework-agnostic TS libraries (e.g. terrain.ts + .wgsl)
│       └── types/             # declarations for those libs / third-party modules
├── svelte/
│   ├── app.ts                 # Inertia client + SSR entry
│   ├── components/
│   │   ├── ui/<name>/         # one folder per ui component: its parts + index.ts barrel (card/Card.svelte, ...)
│   │   ├── core/              # building blocks with no look of their own: Portal.svelte, ...
│   │   ├── form/              # form controls
│   │   ├── table/             # data table pieces
│   │   └── <feature>/         # components used by one feature only (settings/, ...)
│   ├── composables/           # useX.ts, or useX.svelte.ts when it uses runes
│   ├── layouts/               # AppLayout.svelte, AuthLayout.svelte
│   │   └── included/          # app chrome used by the layouts: Sidebar.svelte, Topbar.svelte, Footer.svelte, ...
│   ├── pages/                 # Inertia pages; "settings/Profile" → pages/settings/Profile.svelte
│   ├── stores/                # shared state: <name>.svelte.ts ($state classes + createContext)
│   ├── types/                 # index.ts: shared types (PageProps, models)
│   └── utils/                 # pure helpers: cn.ts, format.ts, http.ts
└── views/app.html             # root view
```

- Component files are **PascalCase** (`PageHeader.svelte`). Page folders are lowercase (`pages/settings/`). TS modules are camelCase (`useToast.svelte.ts`, `format.ts`).
- A `.ts` file that uses runes must be named `*.svelte.ts`.
- Import through the `@` alias (`@/svelte/...`, `@/assets/...`). Relative imports are only for siblings inside the same feature folder.
- Do not create empty folders ahead of time. Create a folder from the tree when its first file lands there.
- Persistent layouts go on the page through `<script module>`: `export const layout = AppLayout;`.

## Coding style

- **Indentation: 4 spaces**, no tabs, in every file (`.svelte`, `.ts`, `.css`).
- **Punctuation follows the project formatter** (`fmt` in `vite.config.ts`: single quotes, semicolons, 120 columns). `vp fmt` does not cover `.svelte`, so match the same style by hand there.
- `<script lang="ts">` in every component. Type props with an `interface Props` (a page's props interface extends `PageProps` from `@/svelte/types` when it reads shared props).
- Component tags in **PascalCase** (`<PageHeader>`, `<Link>`).
- No column alignment: one space after `:` in objects and before `from` in imports.
- Shared helpers live once in `utils/` or `composables/`. Never redeclare a local copy in a component.

### Import ordering

Group imports in this order, separated by one blank line:

1. `import type { … }`: type-only imports
2. `import { Foo } from '…'`: named imports
3. `import Foo from '…'`: default imports (this includes every `.svelte` component and asset)

Inside each group, vendor packages come before `@/` paths, each sorted alphabetically.

```ts
import type { PageProps } from '@/svelte/types';

import { Link, page } from '@inertiajs/svelte';
import { onMount } from 'svelte';
import { useToast } from '@/svelte/composables/useToast.svelte';

import AppLayout from '@/svelte/layouts/AppLayout.svelte';
import { Card } from '@/svelte/components/ui/card';
```

### Comments

- Comments are written in **English** and always use the `/** … */` block format. Never use `//`.
- Group declarations in `<script>` and `.ts` files under section headers, in this order, skipping the ones that don't apply:
  - `define import`
  - `define types`
  - `define props`: the `$props()` destructure, including callback props
  - `define initialization`: `usePage`, `useForm`, composable calls
  - `define injection`: context reads and writes (`createContext` getters/setters)
  - `define variable`: `$state`, `$derived`, plain constants
  - `define effect`: `$effect` calls, if any are unavoidable
  - `define expose`: functions the component exports to its parent
- Write section headers in multi-line form. A header may carry an extra paragraph explaining a non-obvious choice.
- Every function gets its own `/** … */` explaining what it does or why (one line is usually enough). Do not restate what a well-named identifier already says.

```svelte
<script module lang="ts">
    /**
     * define layout
     */
    import AppLayout from '@/svelte/layouts/AppLayout.svelte';

    export const layout = AppLayout;
</script>

<script lang="ts">
    /**
     * define import
     */
    import type { PageProps } from '@/svelte/types';

    import { router } from '@inertiajs/svelte';

    import { Card } from '@/svelte/components/ui/card';

    /**
     * define types
     */
    interface Release {
        id: number;
        version: string;
        changes: number;
    }

    interface Props extends PageProps {
        releases: Release[];
    }

    /**
     * define props
     */
    let { releases }: Props = $props();

    /**
     * define variable
     *
     * Totals are derived so partial reloads of `releases` stay in sync.
     */
    let expanded = $state(false);
    const total = $derived(releases.reduce((sum, release) => sum + release.changes, 0));

    /**
     * reload only the releases prop
     */
    function refresh() {
        router.reload({ only: ['releases'] });
    }
</script>

<Card class="changelog">
    <div class="changelog-header">
        <span>{total}</span>
        <button type="button" class="changelog-toggle" onclick={() => (expanded = !expanded)}>Toggle</button>
        <button type="button" class="changelog-refresh" onclick={refresh}>Refresh</button>
    </div>

    {#if expanded}
        {#each releases as release (release.id)}
            <div class="changelog-row">{release.version}</div>
        {/each}
    {/if}
</Card>
```

## CSS (PATENT RULE — styling lives in `.css`, not in templates)

Components ported from shadcn/ui follow the `ui-components` skill on top of this: their CSS sits in `@layer components` and copies shadcn's utility strings verbatim, brackets included.

- A component's baseline look lives in a scoped, nested class in `resources/assets/css/components/<name>.css` (or `layouts/<name>.css`), written with `@apply` and imported from `app.css`. The template uses one semantic class per element.
- Inline utilities are only for one-off, instance-specific tweaks (a single `col-span-12`, a per-use `mt-2`). If two elements share a utility set, it belongs in a CSS class.
- Do not add `<style>` blocks to components. Use the CSS files above, and use `:global` only for third-party markup you cannot class.

```css
.card {
    @apply rounded-xl border p-5;

    .card-header {
        @apply mb-4 flex items-center justify-between;
    }
}
```

- **Tailwind values come from the scale, not brackets.** `w-[356px]` → `w-89`, `max-h-[300px]` → `max-h-75`. Keep brackets only for off-scale values, `calc()`, viewport units, grid templates, or multi-layer shadows.
- **Font sizes use named tokens**, never `text-[11px]`. Add the token to `@theme` in `app.css` (`--text-2xs: 0.6875rem;`) and use `text-2xs`.
- **Express styles with utilities.** When the value is missing, register a `@theme` token so it becomes a utility instead of hand-writing `box-shadow:`, `animation:`, `background:` and similar. Raw declarations are fine only where no utility can express them (`@keyframes` bodies, data-URI backgrounds, scrollbar properties, `content: ''`).
- **Never hand-write `backdrop-filter`**: the build drops the unprefixed form. Use `@apply backdrop-blur-* backdrop-saturate-*`.
- **Prefer native variants** (`hover:`, `first:`, `has-[…]:`, `aria-*:`, `data-*:`) over arbitrary `[&…]` selectors.

## Verification

```sh
pnpm list svelte          # must report 5.x or newer
pnpm run types:check      # svelte-check, zero errors and zero warnings
pnpm run check            # vp lint + format (TS, CSS, config)
pnpm run build            # production build
```
