/**
 * shadcn-ref — downloads the shadcn/ui sources the Svelte components are ported from.
 * Port-phase tooling: run as `node scripts/ui-port/shadcn-ref.mjs` (needs Node and network access).
 *
 * Usage: node shadcn-ref.mjs
 * Writes .cache/ui-port/shadcn-ref/
 *   new-york-v4/ui/<name>.tsx            component sources (registry:ui)
 *   new-york-v4/hooks/<name>.ts(x)       hooks the components use (registry:hook)
 *   new-york-v4/examples/<id>.tsx        example sources (registry:example), the ids /view/new-york-v4/<id> renders
 *   new-york-v4/blocks/<name>/...        block sources (registry:block), every file of the block
 *   new-york-v4/meta.json                name → { name, type, dependencies, registryDependencies, files }
 *   github/examples/<id>.tsx             docs examples of components that have no new-york-v4 example
 *                                        (chat set: attachment, bubble, marker, message, message-scroller),
 *                                        from the shadcn repo's apps/v4/examples/radix (written for another style)
 *   github/message-scroller/*.ts(x)      the headless @shadcn/react message-scroller the component wraps
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const base = 'https://ui.shadcn.com/r/styles/new-york-v4';
const refRoot = join(import.meta.dirname, '../../.cache/ui-port/shadcn-ref');
const out = join(refRoot, 'new-york-v4');
const folders = {
    'registry:ui': 'ui',
    'registry:hook': 'hooks',
    'registry:example': 'examples',
    'registry:block': 'blocks',
};

/**
 * write a file, creating its folder
 */
function save(file, content) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
}

/**
 * path of a block file inside blocks/<name>/: what follows "blocks/<name>/" in the registry path, else the file name
 */
function blockPath(name, path) {
    const marker = `/${name}/`;
    const at = path.indexOf(marker);
    return at >= 0 ? path.slice(at + marker.length) : path.split('/').pop();
}

const registry = await (await fetch(`${base}/registry.json`)).json();
const items = (registry.items ?? registry).filter((item) => item.type in folders);

const meta = {};
let failed = 0;
const queue = [...items];

/**
 * fetch registry items a few at a time
 */
async function worker() {
    for (let item = queue.shift(); item; item = queue.shift()) {
        try {
            const detail = await (await fetch(`${base}/${item.name}.json`)).json();
            const folder = folders[item.type];
            const files = (detail.files ?? []).filter((f) => f.content);
            if (!files.length) throw new Error('no file content');
            if (folder === 'blocks') {
                for (const f of files) save(join(out, folder, item.name, blockPath(item.name, f.path)), f.content);
            } else {
                const ext = files[0].path.match(/\.[a-z]+$/)?.[0] ?? '.tsx';
                save(join(out, folder, `${item.name}${ext}`), files[0].content);
            }
            meta[item.name] = {
                name: item.name,
                type: item.type,
                dependencies: detail.dependencies ?? null,
                registryDependencies: detail.registryDependencies ?? null,
                files: files.map((f) => f.path),
            };
        } catch (error) {
            failed++;
            console.error(`${item.name}: ${error.message}`);
        }
    }
}

await Promise.all(Array.from({ length: 8 }, worker));
const byName = ([a], [b]) => (a < b ? -1 : a > b ? 1 : 0);
save(join(out, 'meta.json'), JSON.stringify(Object.fromEntries(Object.entries(meta).sort(byName)), null, 1));
console.log(`${Object.keys(meta).length} registry items written to ${out}${failed ? `, ${failed} failed` : ''}`);

/**
 * the chat set's docs examples and headless scroller, straight from the shadcn repository
 */
const repo = 'shadcn-ui/ui';
const tree = await (await fetch(`https://api.github.com/repos/${repo}/git/trees/main?recursive=1`)).json();
const wanted = (tree.tree ?? [])
    .map((entry) => entry.path)
    .filter(
        (path) =>
            /^apps\/v4\/examples\/radix\/(attachment|bubble|marker|message|shimmer)[^/]*\.tsx$/.test(path) ||
            /^packages\/react\/src\/message-scroller\/(?!.*\.test\.)[^/]+\.tsx?$/.test(path),
    );
let fetched = 0;
for (const path of wanted) {
    const response = await fetch(`https://raw.githubusercontent.com/${repo}/main/${path}`);
    if (!response.ok) {
        console.error(`${path}: HTTP ${response.status}`);
        continue;
    }
    const target = path.startsWith('apps/')
        ? join(refRoot, 'github/examples', path.split('/').pop())
        : join(refRoot, 'github/message-scroller', path.split('/').pop());
    save(target, await response.text());
    fetched++;
}
console.log(`${fetched} files from github.com/${repo} written to ${join(refRoot, 'github')}`);
