/**
 * Headless Chrome over the DevTools protocol, with Node's built-in WebSocket (no Puppeteer).
 * The browser comes from CHROME_PATH, or the first of google-chrome / chromium / chrome found on PATH
 * (or the usual macOS app location).
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { delimiter, join } from 'node:path';

/**
 * define paths
 */
export const root = join(import.meta.dirname, '../..');
export const cache = join(root, '.cache/ui-port');

/**
 * find the Chrome/Chromium executable
 */
export function findChrome() {
    if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
    const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'];
    for (const dir of (process.env.PATH ?? '').split(delimiter)) {
        for (const name of names) if (dir && existsSync(join(dir, name))) return join(dir, name);
    }
    const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (existsSync(mac)) return mac;
    throw new Error('Chrome or Chromium not found: install it or set CHROME_PATH');
}

/**
 * start a headless browser with a throwaway profile under `tmpDir` and connect to it
 */
export async function launchChrome(tmpDir, extraArgs = []) {
    const profile = mkdtempSync(join(tmpDir, 'chrome-'));
    const chrome = spawn(
        findChrome(),
        [
            '--headless=new',
            '--no-sandbox',
            '--disable-gpu',
            '--hide-scrollbars',
            '--remote-debugging-port=0',
            `--user-data-dir=${profile}`,
            ...extraArgs,
            'about:blank',
        ],
        { stdio: 'ignore' },
    );
    let port;
    for (let i = 0; i < 100 && !port; i++) {
        await new Promise((r) => setTimeout(r, 100));
        const file = join(profile, 'DevToolsActivePort');
        if (existsSync(file)) port = readFileSync(file, 'utf8').split('\n')[0];
    }
    if (!port) {
        chrome.kill();
        throw new Error('Chrome did not open its DevTools port');
    }
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));

    let seq = 0;
    const pending = new Map();
    const listeners = new Set();
    ws.addEventListener('message', (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message));
            else resolve(msg.result);
        } else for (const listener of listeners) listener(msg);
    });

    /** send a CDP command, to the browser or (with a session id) to one tab */
    const send = (method, params = {}, sessionId) =>
        new Promise((resolve, reject) => {
            const id = ++seq;
            pending.set(id, { resolve, reject });
            ws.send(JSON.stringify({ id, method, params, sessionId }));
        });

    /** resolve with the next `method` event of a tab, or null after `ms` */
    const waitEvent = (sessionId, method, ms = 30000) =>
        new Promise((resolve) => {
            const listener = (msg) => {
                if (msg.sessionId !== sessionId || msg.method !== method) return;
                clearTimeout(timer);
                listeners.delete(listener);
                resolve(msg);
            };
            const timer = setTimeout(() => {
                listeners.delete(listener);
                resolve(null);
            }, ms);
            listeners.add(listener);
        });

    /** shut the browser down and remove its profile */
    const close = async () => {
        ws.close();
        const exited = new Promise((r) => chrome.once('exit', r));
        chrome.kill();
        await exited;
        rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
    };

    return { profile, send, waitEvent, close };
}
