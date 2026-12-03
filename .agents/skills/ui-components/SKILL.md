---
name: ui-components
description: Rules for the hand-written Svelte 5 port of shadcn/ui (new-york-v4 style) under resources/svelte/components/ui/, its CSS under resources/assets/css/components/ui/, its demos under resources/svelte/components/demo/, and the pixel comparison against ui.shadcn.com. Use when adding, changing, or reviewing any ui component, demo, or icon.
---

# UI components (shadcn/ui new-york-v4 → Svelte 5, no UI library)

The look must be **1:1 with shadcn/ui new-york-v4**. Everything is written by hand: no shadcn-svelte, no bits-ui, no Radix port, no headless library. Allowed runtime dependencies: `tw-animate-css` (animations) and, for charts, `d3-scale` + `d3-shape` (the math recharts itself is built on). Nothing else without the owner's approval: react-day-picker, embla, input-otp, react-resizable-panels, @tanstack/table, cmdk, base-ui and the like are re-implemented by hand.

Also follow `svelte-code-style` (Svelte 5 runes, folder/comment/import style). Where it conflicts with this skill, this skill wins for ui components.

## Reference material

- **Sources (React):** `.cache/ui-port/shadcn-ref/new-york-v4/ui/<name>.tsx` (component) and `.../examples/<example-id>.tsx` (demo), downloaded by `node scripts/ui-port/shadcn-ref.mjs` (see Port tooling). `meta.json` lists dependencies. These are the truth for class strings, DOM structure, `data-slot` names and defaults.
- **Behaviour:** the component is built on a Radix primitive (`radix-ui`). Reproduce Radix's DOM attributes (`data-state`, `data-orientation`, `data-disabled`, `data-side`, `aria-*`, roles) and its keyboard interactions. Radix docs: `https://www.radix-ui.com/primitives/docs/components/<name>` (keyboard tables); WAI-ARIA APG patterns where Radix follows them.
- **Visual reference:** `https://ui.shadcn.com/view/new-york-v4/<example-id>` renders the React example (or block) alone.
- **Blocks** (`registry:block`: dashboard-01, sidebar-*, login-*, signup-*, chart-*): every file of a block is in `.cache/ui-port/shadcn-ref/new-york-v4/blocks/<block-id>/`.
- **Chat set** (attachment, bubble, marker, message, message-scroller): the components are in `new-york-v4/ui/`, but their examples exist only in the docs, written for another style: `.cache/ui-port/shadcn-ref/github/examples/<id>.tsx`. Port the markup and use our new-york-v4 components for its imports. There is no `/view/new-york-v4/<id>` page for them, so they cannot be pixel-compared: check them against the class strings and DOM of the sources instead. The headless `@shadcn/react` scroller that `message-scroller` wraps is in `.cache/ui-port/shadcn-ref/github/message-scroller/`.

## File layout

```
resources/svelte/components/ui/<name>/       one folder per shadcn component (kebab-case, same as shadcn)
├── <Part>.svelte                             one file per exported part: Card.svelte, CardHeader.svelte, ...
└── index.ts                                  barrel: export { default as CardHeader } from './CardHeader.svelte';
resources/assets/css/components/ui/<name>.css one CSS file per component (already imported by app.css)
resources/svelte/components/demo/<name>/<PascalExampleId>.svelte   button-demo → button/ButtonDemo.svelte
resources/svelte/components/blocks/<block-id>/Page.svelte            a block's page.tsx (sidebar-07 → blocks/sidebar-07/Page.svelte),
                                              with its other files next to it in PascalCase (AppSidebar.svelte, NavMain.svelte, data.ts)
resources/svelte/composables/                 shared behaviour (runes) used by several components
```

- Demos and blocks are picked up automatically by `components/demo/registry.ts` (blocks load lazily), so `/components?example=<id>` and the comparison harness find them without any registration.
- Static files a source references by absolute path (`/avatars/shadcn.jpg`, `/placeholder.svg`) are served from `public/` with the same path.

- Types shared by a component's parts or its consumers (variants, sizes, states) live in `<name>/types.ts` and are re-exported from `index.ts`. Never `export type` from a `<script module>` block: the type-aware linter (`vp lint`) cannot read `.svelte` module exports.
- Part names mirror the shadcn exports (`CardHeader`, `AccordionTrigger`, `ToggleGroupItem`). Import from the barrel: `import { Card, CardHeader } from '@/svelte/components/ui/card';`.
- When several agents port components in parallel, each touches only its own components: never edit `app.css`, `Showcase.svelte`, `pages/components/Index.svelte`, or another component's folder unless your task includes it.

## Markup rules

- Every element that has `data-slot="…"` in shadcn keeps **the same `data-slot`** and the same element type (div/span/button/nav/ol/…), so shadcn's cross-component selectors (`has-data-[slot=card-action]`, `*:data-[slot=alert-description]`, `in-data-[slot=button-group]`) keep working.
- The styling hook is one class per part: `ui-<data-slot>` (`ui-card`, `ui-card-header`, `ui-accordion-trigger`). Put it first in the class array, then the consumer's class: `class={['ui-card-header', className]}`.
- Variants and sizes are data attributes, exactly like shadcn new-york-v4 sets them: `data-variant={variant}`, `data-size={size}`. CSS selects them with `&[data-variant='outline']`.
- Behaviour state goes in Radix's attributes (`data-state="open|closed|checked|unchecked|active|inactive|on|off"`, `data-orientation`, `data-disabled=""` when disabled), because the class strings target them.
- Tailwind group/peer markers (`group`, `group/switch`, `peer`, `@container/card-header` when it is a container *name* on the element) are **markup**, not CSS: put them in the class array next to `ui-*`, since `@apply group` is not allowed.
- Icons: `import { Icon } from '@/svelte/components/ui/icon';` then `<Icon name="chevron-down" />` (lucide kebab-case names; Tabler ones as `tabler:<name>`, Tabler's filled set as `tabler:<name>-filled`). It renders the same `<svg class="lucide lucide-…">` as lucide-react, so `[&_svg:not([class*='size-'])]:size-4` still works. All icons used by the new-york-v4 sources, examples and blocks and by the chat-set examples are already in `icons.ts`. If one is missing, add it with `node scripts/ui-port/icons.mjs <Name>...` (it rewrites `icons.ts`; when agents work in parallel, report the missing icon instead of running it). Names follow the latest lucide release; the artwork is lucide 0.474.0, the version ui.shadcn.com pins.

## Component API rules

- Props: shadcn/Radix prop names and defaults (`variant`, `size`, `orientation`, `disabled`, `defaultValue`, `type="single|multiple"`, `collapsible`, …). React-only names translate: `className` → `class`, `htmlFor` → `for`, `onCheckedChange` / `onValueChange` / `onOpenChange` stay as callback props.
- Always accept and spread `...rest` (typed with `svelte/elements` attributes) onto the root element, accept `class`, and expose `ref = $bindable(null)`.
- Content is the `children` snippet.
- Controlled + uncontrolled state: a `$bindable` prop (`value`, `checked`, `open`, `pressed`) whose initial value comes from `defaultValue` / `defaultChecked` / `defaultOpen` / `defaultPressed` when the caller doesn't bind it, plus the `on…Change` callback fired on every user change.
- Parts talk to their root through a typed context created with `createContext` from `svelte` (one `context.ts` per component folder when it has parts), never through module-level state.
- **asChild**: Radix's `asChild` becomes an optional `child` snippet that receives the props the part would have put on its own element: `child?: Snippet<[{ props: Record<string, unknown> }]>`. When given, render `{@render child({ props })}` instead of the default element. For a plain link, `Button` takes `href` and renders `<a>`.
- Ids: `$props.id()` for generated ids (aria-controls, aria-labelledby).

## Overlay primitives

Overlays are built from shared, hand-written equivalents of Radix's internals. Use them; do not re-implement them inside a component. `ui/popover/` (non-modal, positioned) and `ui/dialog/` (modal) are the reference implementations: copy their structure.

| Need | Use | Radix equivalent |
| --- | --- | --- |
| Render at the end of `<body>` | `components/primitive/Portal.svelte` (`<Portal>…</Portal>`, keeps contexts) | Portal |
| Exit animations | `usePresence(() => forceMount \|\| open)`, `{#if presence.isPresent}`, `{@attach presence.attach}` | Presence |
| Escape / outside click / outside focus | `{@attach dismissableLayer(() => ({ onDismiss, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, disableOutsidePointerEvents, branches }))}` (`composables/useDismissableLayer.svelte.ts`) | DismissableLayer |
| Focus trap, auto focus, focus return | `{@attach focusScope(() => ({ trapped, loop, onMountAutoFocus, onUnmountAutoFocus }))}` + `onMount(() => useFocusGuards())`; helpers `focus()`, `getTabbables()` (`composables/useFocusScope.svelte.ts`) | FocusScope, FocusGuards |
| Modal side effects | `lockScroll()` and `hideOthers([node])` (`composables/useScrollLock.ts`), both return their undo | react-remove-scroll, aria-hidden |
| Positioning next to an anchor | `usePopper()` → `Popper` (`composables/usePopper.svelte.ts`) | Popper (floating-ui) |

Positioned content (popover, tooltip, hover-card, menus, select popper mode) renders exactly like Radix:

```svelte
<Portal>
    <div data-radix-popper-content-wrapper="" style={popper.wrapperStyle} {@attach popper.floating(() => ({ side, sideOffset, align, alignOffset, avoidCollisions, collisionPadding, sticky, hideWhenDetached }))}>
        <div data-slot="…-content" data-state=… data-side={popper.placedSide} data-align={popper.placedAlign}
             style="--radix-<name>-content-transform-origin: var(--radix-popper-transform-origin); …; {popper.isPositioned ? '' : 'animation: none;'}" …>
```

- The root creates the `Popper` and shares it in its context. The trigger registers itself with `popper.anchor` (attachment); a virtual point anchor (context menu) goes in `popper.virtualAnchor = { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) }`.
- Copy the component's own CSS variable aliases from Radix's source (`--radix-tooltip-content-transform-origin`, `--radix-select-trigger-width`, …): the shadcn class strings use them.
- Arrows: `{@attach popper.arrow}` on the arrow wrapper `<span style={popper.arrowStyle}>` holding Radix's `<svg width="10" height="5" viewBox="0 0 30 10" preserveAspectRatio="none"><polygon points="0,0 30,0 15,10" /></svg>` (the shadcn class goes on the svg).
- A trigger with a `child` snippet must still register its element: put an attachment in the props it hands to the child, `[createAttachmentKey()]: track` (see `PopoverTrigger.svelte`); `Button` spreads it onto its element.
- Attach `dismissableLayer` **before** `focusScope` on the same element (Radix's effect order): the focus scope's mount auto-focus must find the new layer already registered, or a parent non-modal layer sees "focus outside" and closes.
- Create a trigger's attachment key once (`const trackKey = createAttachmentKey();` outside `$derived`), so the attachment isn't torn down and re-run on every state change.
- Every overlay depends on the shared primitives: fix a bug or add a missing option in the primitive itself, not in a local copy, and re-run the comparisons of the overlays that use it. When agents work in parallel, only the one coordinating them edits the primitives: describe the problem and the change you need in your report, and work around it locally only if you are blocked.

## CSS rules

```css
/**
 * Card — shadcn/ui new-york-v4.
 */
@layer components {
    .ui-card {
        @apply flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm;
    }

    .ui-card-header {
        @apply grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6;
    }
}
```

- Everything lives inside `@layer components`, so a consumer's utility class (`class="rounded-full"`) overrides the component exactly like shadcn's `cn()` / tailwind-merge does.
- **Copy shadcn's class strings verbatim** into `@apply` (including `ring-[3px]`, `h-[calc(...)]`, `text-[0.8rem]` and similar). Fidelity beats the "no brackets" rule of `svelte-code-style` for ported components.
- The base class string goes on `.ui-<slot>`. Each variant and size gets its own nested rule (`&[data-variant='ghost'] { … }`, `&[data-size='sm'] { … }`) so the more specific selector wins where shadcn relied on tailwind-merge (for example `gap-2` in the base and `gap-1` in a size).
- When shadcn computes classes in JS (conditional `cn(...)` branches), express the branch as a data attribute or a modifier in CSS. Do not put long utility strings in the template.
- Do not write `<style>` blocks.
- Do not add `cursor-pointer` to a component: `base.css` gives every clickable element (buttons, ARIA widgets, selects, labels of checkbox/radio/switch) the pointer cursor in `@layer base`. Keep shadcn's own `cursor-*` classes (`cursor-not-allowed`, `cursor-default`) as they are; they win over the base rule.

## Demos

- Port **every** new-york-v4 example of your components (`ls .cache/ui-port/shadcn-ref/new-york-v4/examples | grep '^<name>-'`), one Svelte file each, keeping the example's markup and utility classes as-is (demos are allowed inline utilities: they mirror shadcn's example code 1:1).
- Example code that uses `next/link` uses `<a href>`. Data that React keeps in `useState` becomes `$state`.
- An example that depends on a component that doesn't exist yet in `resources/svelte/components/ui/` is **skipped**: list it in your report with the missing component.
- Form examples built on react-hook-form / tanstack-form / formisch / zod (`form-*`) are out of scope.

## Port tooling (port phase only)

`scripts/ui-port/` holds the tools for porting and verifying components against ui.shadcn.com. They exist only while the kit is being ported: once it is done, delete `scripts/ui-port/` and `.cache/ui-port/` together with this section and the steps that use them (reference sources, icon generator, step 2 of Verification).

- Prerequisites: Node (the version in `package.json` `engines`) with `pnpm install` done, Chrome or Chromium (found on `PATH` as `google-chrome`, `chromium` or `chrome`, or set `CHROME_PATH`), and network access to ui.shadcn.com and the npm registry.
- Run them from anywhere: they resolve the project from their own location. Output goes to `.cache/ui-port/` (gitignored).

| Script | Does |
| --- | --- |
| `node scripts/ui-port/shadcn-ref.mjs` | downloads the new-york-v4 component and example sources into `.cache/ui-port/shadcn-ref/new-york-v4/` |
| `node scripts/ui-port/compare.mjs [options] <example-id>... \| --all` | screenshots reference and port side by side (see Verification); `--theme light\|dark\|both`, `--width N`, `--full`, `--tag`, `--action`, `--probe` |
| `node scripts/ui-port/icons.mjs <Name>...` | adds lucide (or `tabler:<name>`) icons to `ui/icon/icons.ts` |

## Verification (required before you report done)

1. `pnpm run types:check` and `pnpm run check` (vp lint + format; `vp fmt <files>` fixes formatting): zero errors and zero warnings. Run them from the project root.
2. `node scripts/ui-port/compare.mjs <example-id>...`: compares each example against `ui.shadcn.com/view/new-york-v4/<id>` in light and dark. It prints `diff_pct` and writes `.cache/ui-port/compare/<id>-<theme>.png` as `[reference | ours | diff in red]`. Read the PNG when a diff isn't ~0. Target **< 0.5%**. Anything above has to be explained (font antialiasing, a caret, a random value, live data such as dates) or fixed.
   Overlays must also be compared **open**: `--tag open --action 'click:text=Open'` (steps: `click:`, `rightclick:`, `hover:`, `focus:`, `key:<Key>`, `type:<text>`, `wait:<ms>`; targets are CSS selectors or `text=<exact text>`; repeat `--action` for several steps). The reference's `asChild` triggers carry no `data-slot`, so target them with `text=`. Blocks are whole pages: compare them with `--full` (the whole viewport, or the whole scroll height), at the default width and at `--width 1440`. Use the same steps for both sides; check behaviour (focus target, state after Escape, keyboard navigation) with `--probe '<js expression>'`, which prints its JSON result on the reference and on ours.
3. When several agents work in the same checkout, do **not** run `pnpm run build` (they share `public/build`). Do not commit unless asked.
