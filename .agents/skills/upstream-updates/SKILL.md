---
name: upstream-updates
description: Brings updates from the official Laravel for Rust repositories into this project, both the laravel-rust framework crate (github.com/laravel/rust-framework) and the application skeleton the project was created from (github.com/laravel/rust). Use when asked to update Laravel for Rust, check for upstream releases, or apply patches from the official repo.
---

# Upstream updates

This project started from the official Laravel for Rust skeleton but has diverged: the frontend is Svelte 5 instead of React, the package manager is pnpm, and the README, routes, and UI kit are its own. Updates therefore come from two places and are brought in differently.

| Upstream | What it is | How it reaches us |
| --- | --- | --- |
| `laravel/rust-framework` (crate `laravel-rust` and its `laravel-rust-*` crates) | the framework | Cargo: `Cargo.lock` / `Cargo.toml` |
| `laravel/rust` (default branch `0.x`, tags `vX.Y.Z`) | the application skeleton `laravel new` copies | port each release's diff by hand into our files |

## Baseline

The skeleton release this project is synced to: **v0.1.3** (Laravel for Rust 0.1.5).

Update this line in the same commit that applies a newer skeleton release.

## 1. Check what's new

```shell
grep -A1 '^name = "laravel-rust"$' Cargo.lock                          # installed framework version
curl -s -A rexus https://crates.io/api/v1/crates/laravel-rust | python3 -c 'import json,sys; print(json.load(sys.stdin)["crate"]["max_stable_version"])'
gh api repos/laravel/rust/releases --jq '.[] | "\(.tag_name) \(.published_at)\n\(.body)\n"'
```

Report what's newer than the installed framework and the baseline, with the release notes, before changing anything.

## 2. Framework (laravel-rust)

- **Patch release** (0.1.4 → 0.1.5): `cargo update -p laravel-rust`. This moves every `laravel-rust-*` crate together. `Cargo.toml` (`"0.1"`) stays as it is. Patch releases never require application changes.
- **Minor release** (0.1 → 0.2): it may change the public API. Change the version in `Cargo.toml`, then work through that version's section of `UPGRADE.md` in `laravel/rust-framework` (`gh api repos/laravel/rust-framework/contents/UPGRADE.md --jq .content | base64 -d`). A new skeleton release usually ships alongside it; apply that too (step 3).
- Check that `git diff Cargo.lock` only moves `laravel-rust*` crates unless an update of something else was intended.
- After updating, the version-matched docs move too: `.agents/skills/writing-laravel-rust-apps/scripts/docs-path.sh` prints the new path.

## 3. Skeleton (laravel/rust)

Get the diff from the baseline to the target release, and save it in the scratch folder, never in the repository:

```shell
gh api repos/laravel/rust/compare/v<baseline>...v<target> --jq '.files[] | "\(.status) \(.filename)"'
gh api repos/laravel/rust/compare/v<baseline>...v<target> -H 'Accept: application/vnd.github.diff' > <scratch>/skeleton.diff
```

Read every hunk and decide per file using the map below. For files that still match upstream, `git apply --check -v --include='<path>' <diff>` and then `git apply` applies the hunks as they are. A path that only moved can be remapped in a copy of the diff (`sed 's#upstream/path#our/path#g'`). Port everything else by hand, keeping the intent of the change.

| Upstream path | Ours | How |
| --- | --- | --- |
| `src/**`, `database/**`, `tests/**`, `build.rs`, `rustfmt.toml`, `.cargo/`, `.github/`, `.gitattributes`, `.env.example` | same path | apply; `src/routes/web.rs` has our own routes (`/`, `/welcome`, `/components`), so port its hunks by hand |
| `.agents/skills/<name>/` except `inertia-frontend` | same path | apply |
| `.agents/skills/inertia-frontend/SKILL.md` | same path, rewritten for Svelte 5 | port the intent, never the React code |
| `AGENTS.md` | same path, with our skills added | port by hand; keep our `svelte-code-style`, `ui-components` and `upstream-updates` entries |
| `resources/js/pages/<Name>.tsx` | `resources/svelte/pages/<Name>.svelte` | port React to Svelte 5 (see `svelte-code-style`) |
| `resources/js/app.tsx` | `resources/svelte/app.ts` | port by hand |
| `resources/js/welcome/terrain.ts`, `terrain.wgsl` | `resources/assets/js/libs/terrain.ts`, `terrain.wgsl` | apply with the path remapped |
| `resources/css/app.css` | `resources/assets/css/app.css` | port by hand: ours imports the UI kit's CSS |
| `resources/images/*` | `resources/assets/images/*` | copy |
| `resources/views/app.html` | same path | apply or port |
| `package.json` | same path | port: `npm run` becomes `pnpm run`, React packages become their Svelte counterparts; then `pnpm install` to update `pnpm-lock.yaml` |
| `package-lock.json` | `pnpm-lock.yaml` | never copy; regenerate with `pnpm install` |
| `vite.config.ts`, `tsconfig.json` | same path, with the Svelte plugin and `@` alias | port by hand |
| `README.md`, `LICENSE.md` | ours | skip |

Skip a change that only concerns React or only the upstream README, and say so in the report. Never let a skeleton change overwrite the UI kit (`resources/svelte/components/`, `resources/assets/css/components/`), the `ui-components` or `svelte-code-style` skills, or the layouts.

## 4. Verify

```shell
cargo fmt --check
cargo clippy --all-targets
cargo test
pnpm run types:check
pnpm run check
```

All of them must pass with zero warnings. When a change alters behaviour (a status code, a route, a migration), check that behaviour as well, with a feature test where it fits.

## 5. Report and commit

- Report a table of every upstream change: what it does, whether it was applied, ported, or skipped (and why), and the files it touched here.
- Update the **Baseline** line above.
- Commit only when asked: one commit for the framework update (`Upgrade laravel-rust to X.Y.Z`) and one for the skeleton (`Apply laravel/rust vX.Y.Z skeleton updates`, with the release notes' items in the body).
