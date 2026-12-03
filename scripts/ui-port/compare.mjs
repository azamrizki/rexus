/**
 * compare — screenshots shadcn/ui new-york-v4 examples next to our Svelte ports.
 * Port-phase tooling: run from anywhere as `node scripts/ui-port/compare.mjs ...` (paths are resolved from
 * this file). Needs Node with the project's node_modules installed, Chrome/Chromium, and network access.
 *
 * Usage: node compare.mjs [--theme light|dark|both] [--width 1024] [--full] [--probe '<js expr>'] [--tag <name>] [--action '<step>']... <example-id>... | --all
 *   reference: https://ui.shadcn.com/view/new-york-v4/<id>
 *   ours:      Showcase.svelte mounted by a standalone Vite server (no Rust/Inertia needed)
 *   --probe evaluates the expression on both pages (after the actions) and prints the two JSON results.
 *   --action '<step>' (repeatable, run in order on both pages before the screenshot) opens overlays:
 *       click:<target>  rightclick:<target>  hover:<target>  focus:<target>  key:<Key>  type:<text>  wait:<ms>
 *     <target> is a CSS selector, or text=<exact text> for the innermost element with that text.
 *     Keys: Enter, Escape, Tab, Space, ArrowDown, ArrowUp, ArrowLeft, ArrowRight, Home, End, or one character.
 *   --full compares the whole page instead of the example's box (blocks: dashboard-01, sidebar-*, login-*, ...).
 *   --tag <name> names the output <id>-<name>-<theme>.png so an opened state doesn't overwrite the closed one.
 *   The screenshot covers the example plus portalled overlays (popper wrappers, listboxes, dialogs, overlays,
 *   toasts, drawers). Animations are frozen the same way on both sides: looping ones at frame 0, one-shot ones
 *   at their end.
 * Output: .cache/ui-port/compare/<id>[-<tag>]-<theme>.png  ([reference | ours | diff]) plus the matching .json
 *         with the stats. Safe to run several copies in parallel.
 */
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache, launchChrome, root } from './chrome.mjs';
import { diffPng } from './png.mjs';

const here = import.meta.dirname;
const outDir = join(cache, 'compare');
const tmpRoot = join(cache, 'tmp');
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpRoot, { recursive: true });

/**
 * parse arguments
 */
const args = process.argv.slice(2);
const opt = (name, fallback) => {
    const i = args.indexOf(`--${name}`);
    if (i < 0) return fallback;
    return args.splice(i, 2)[1];
};
const theme = opt('theme', 'both');
const themes = theme === 'both' ? ['light', 'dark'] : [theme];
const width = Number(opt('width', '1024'));
const probe = opt('probe', null);
const tag = opt('tag', null);
const full = args.includes('--full');
const actions = [];
for (let i = args.indexOf('--action'); i >= 0; i = args.indexOf('--action')) actions.push(args.splice(i, 2)[1]);
let ids = args.filter((a) => a !== '--all' && a !== '--full');
if (args.includes('--all')) {
    const demo = join(root, 'resources/svelte/components/demo');
    ids = readdirSync(demo, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .flatMap((d) =>
            readdirSync(join(demo, d.name))
                .filter((f) => f.endsWith('.svelte'))
                .map((f) =>
                    f
                        .replace(/\.svelte$/, '')
                        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
                        .toLowerCase(),
                ),
        );
}
if (!ids.length) {
    console.error(
        "usage: node compare.mjs [--theme light|dark|both] [--width N] [--full] [--probe '<js>'] [--tag name] [--action step]... <example-id>... | --all",
    );
    process.exit(1);
}

/**
 * start the standalone Vite server for our side
 */
const nm = (p) => join(root, 'node_modules', p);
const { createServer } = await import(join(nm('vite'), 'dist/vite/node/index.js'));
const { svelte } = await import(join(nm('@sveltejs/vite-plugin-svelte'), 'src/index.js'));
const tailwindcss = (await import(join(nm('@tailwindcss/vite'), 'dist/index.mjs'))).default;
const template = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Geist+Mono:wght@400&display=swap">
</head><body class="antialiased"><div id="app"></div><script type="module" src="/@fs${here}/main.mjs"></script></body></html>`;
const server = await createServer({
    configFile: false,
    root,
    logLevel: 'error',
    plugins: [
        svelte({ configFile: false }),
        tailwindcss(),
        {
            name: 'ui-port-html',
            configureServer(s) {
                s.middlewares.use('/__ui', async (req, res) => {
                    res.setHeader('content-type', 'text/html');
                    res.end(await s.transformIndexHtml(req.originalUrl ?? '/__ui', template));
                });
            },
        },
    ],
    resolve: { alias: { '@': join(root, 'resources') } },
    server: { port: 0, strictPort: false, fs: { allow: [root] }, hmr: false, watch: null },
});
await server.listen();
const ours = server.resolvedUrls.local[0].replace(/\/$/, '');

const tmp = mkdtempSync(join(tmpRoot, 'compare-'));
const { send, waitEvent, close } = await launchChrome(tmp, ['--font-render-hinting=none']);

/**
 * measure the example: union of every descendant box inside the example container, plus portalled overlays
 */
const measure = `(() => {
    const root = document.querySelector('[data-ui-example]') ?? document.querySelector('body > div.bg-background, body > div > div.bg-background, div.bg-background');
    if (!root) return null;
    const overlays = '[role=listbox], [data-radix-popper-content-wrapper], [data-radix-popper-content-wrapper] *, [role=dialog], [role=dialog] *, [role=alertdialog], [role=alertdialog] *, [data-slot$=overlay], [data-sonner-toast], [data-sonner-toast] *, [data-vaul-drawer], [data-vaul-drawer] *';
    let r = { x1: Infinity, y1: Infinity, x2: 0, y2: 0 };
    for (const el of [...root.querySelectorAll('*'), ...document.querySelectorAll(overlays)]) {
        const b = el.getBoundingClientRect();
        if (!b.width && !b.height) continue;
        r = { x1: Math.min(r.x1, b.left), y1: Math.min(r.y1, b.top), x2: Math.max(r.x2, b.right), y2: Math.max(r.y2, b.bottom) };
    }
    return r.x2 ? { width: Math.ceil(r.x2) + 1, height: Math.ceil(r.y2) + 1 } : null;
})()`;

/**
 * --full: the whole page (blocks fill the viewport and may scroll)
 */
const measurePage = `({ width: innerWidth, height: Math.max(innerHeight, document.documentElement.scrollHeight) })`;

/**
 * centre of an action target, as viewport coordinates; `focusIt` focuses the element too
 */
const locate = (target, focusIt = false) => `(() => {
    const t = ${JSON.stringify(target)};
    let el = null;
    if (t.startsWith('text=')) {
        const text = t.slice(5);
        el = [...document.querySelectorAll('body *')].filter((e) => e.textContent.trim() === text).pop() ?? null;
    } else el = document.querySelector(t);
    if (!el) return null;
    el.scrollIntoView({ block: 'nearest' });
    ${focusIt ? 'el.focus();' : ''}
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
})()`;

const KEYS = {
    Enter: { code: 'Enter', keyCode: 13, text: '\r' },
    Escape: { code: 'Escape', keyCode: 27 },
    Tab: { code: 'Tab', keyCode: 9 },
    Space: { key: ' ', code: 'Space', keyCode: 32, text: ' ' },
    ArrowDown: { code: 'ArrowDown', keyCode: 40 },
    ArrowUp: { code: 'ArrowUp', keyCode: 38 },
    ArrowLeft: { code: 'ArrowLeft', keyCode: 37 },
    ArrowRight: { code: 'ArrowRight', keyCode: 39 },
    Home: { code: 'Home', keyCode: 36 },
    End: { code: 'End', keyCode: 35 },
};

/**
 * run one --action step through real CDP input events
 */
async function act(step, sessionId) {
    const [kind, ...restParts] = step.split(':');
    const arg = restParts.join(':');
    const mouse = (type, x, y, button = 'none', clickCount = 0) => {
        const buttons = { left: 1, right: 2 }[button] ?? 0;
        return send('Input.dispatchMouseEvent', { type, x, y, button, clickCount, buttons }, sessionId);
    };
    if (kind === 'wait') return new Promise((r) => setTimeout(r, Number(arg)));
    if (kind === 'type') return send('Input.insertText', { text: arg }, sessionId);
    if (kind === 'key') {
        const k = KEYS[arg] ?? { code: `Key${arg.toUpperCase()}`, keyCode: arg.toUpperCase().charCodeAt(0), text: arg };
        const key = k.key ?? arg;
        const type = k.text ? 'keyDown' : 'rawKeyDown';
        await send(
            'Input.dispatchKeyEvent',
            { type, key, code: k.code, windowsVirtualKeyCode: k.keyCode, text: k.text },
            sessionId,
        );
        return send(
            'Input.dispatchKeyEvent',
            { type: 'keyUp', key, code: k.code, windowsVirtualKeyCode: k.keyCode },
            sessionId,
        );
    }
    const expression = locate(arg, kind === 'focus');
    const at = (await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId)).result.value;
    if (!at) return console.log(`  action ${step}: target not found`);
    if (kind === 'focus') return;
    await mouse('mouseMoved', at.x, at.y);
    if (kind === 'hover') return;
    const button = kind === 'rightclick' ? 'right' : 'left';
    await mouse('mousePressed', at.x, at.y, button, 1);
    await mouse('mouseReleased', at.x, at.y, button, 1);
}

/**
 * load a page in a fresh tab, run the actions, freeze animations, screenshot the example
 */
async function shoot(url, theme, file) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const metrics = (height) => ({ width, height, deviceScaleFactor: 1, mobile: false });
    await send('Page.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', metrics(900), sessionId);
    const features = [
        { name: 'prefers-color-scheme', value: theme },
        { name: 'prefers-reduced-motion', value: 'reduce' },
    ];
    await send('Emulation.setEmulatedMedia', { features }, sessionId);
    const source = `try { localStorage.setItem('theme', '${theme}') } catch {}`;
    await send('Page.addScriptToEvaluateOnNewDocument', { source }, sessionId);
    const loaded = waitEvent(sessionId, 'Page.loadEventFired');
    await send('Page.navigate', { url }, sessionId);
    await loaded;
    const settle = 'document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 800)))';
    await send('Runtime.evaluate', { expression: settle, awaitPromise: true }, sessionId);
    /** the reference is a React page: give it time to hydrate before it can react to input */
    if (actions.length) await new Promise((r) => setTimeout(r, 1500));
    for (const step of actions) {
        await act(step, sessionId);
        await new Promise((r) => setTimeout(r, 150));
    }
    if (actions.length) await new Promise((r) => setTimeout(r, 700));
    const freeze = `document.getAnimations().forEach((a) => {
        if (a.effect?.getTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; } else a.finish();
    })`;
    await send('Runtime.evaluate', { expression: freeze }, sessionId);
    if (probe) {
        const side = url.includes('shadcn.com') ? 'ref ' : 'ours';
        const params = { expression: probe, returnByValue: true, awaitPromise: true };
        const value = (await send('Runtime.evaluate', params, sessionId)).result.value;
        console.log(`  probe ${side}: ${JSON.stringify(value)}`);
    }
    const expression = full ? measurePage : measure;
    const size = (await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId)).result.value;
    const clip = size
        ? { x: 0, y: 0, width: Math.min(size.width, width), height: Math.min(size.height, 4000), scale: 1 }
        : undefined;
    /** a taller example gets a taller viewport; capturing beyond the viewport would re-layout open overlays */
    const tall = !!clip && clip.height > 900;
    if (tall) await send('Emulation.setDeviceMetricsOverride', metrics(clip.height), sessionId);
    const { data } = await send(
        'Page.captureScreenshot',
        { format: 'png', clip, captureBeyondViewport: tall },
        sessionId,
    );
    writeFileSync(file, Buffer.from(data, 'base64'));
    await send('Target.closeTarget', { targetId });
    return size;
}

try {
    for (const id of ids) {
        for (const theme of themes) {
            const name = `${id}${tag ? `-${tag}` : ''}-${theme}`;
            const refFile = join(tmp, `${name}-ref.png`);
            const oursFile = join(tmp, `${name}-ours.png`);
            const out = join(outDir, `${name}.png`);
            const refSize = await shoot(`https://ui.shadcn.com/view/new-york-v4/${id}`, theme, refFile);
            const oursSize = await shoot(`${ours}/__ui/?example=${id}&theme=${theme}`, theme, oursFile);
            if (!oursSize) {
                console.log(`${id} [${theme}]: our example did not render (check the browser console / Showcase id)`);
                continue;
            }
            const { stats, png } = diffPng(readFileSync(refFile), readFileSync(oursFile));
            writeFileSync(out, png);
            const report = { ...stats, file: out, at: new Date().toISOString() };
            writeFileSync(join(outDir, `${name}.json`), JSON.stringify(report, null, 2));
            const sizes = `ref ${stats.size_ref.join('x')}  ours ${stats.size_ours.join('x')}`;
            console.log(`${id}${tag ? ` (${tag})` : ''} [${theme}]: diff ${stats.diff_pct}%  ${sizes}  -> ${out}`);
            if (!refSize) console.log('  (reference container not found; full viewport compared)');
        }
    }
} finally {
    await close();
    await server.close();
    rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}
