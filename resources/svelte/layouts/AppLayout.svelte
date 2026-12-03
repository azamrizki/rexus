<script lang="ts">
    /**
     * define import
     */
    import type { Snippet } from 'svelte';

    import { page } from '@inertiajs/svelte';

    import Sidebar from '@/svelte/components/shared/Sidebar.svelte';
    import Topbar from '@/svelte/components/shared/Topbar.svelte';

    /**
     * define types
     */
    interface Props {
        children?: Snippet;
    }

    /**
     * define props
     */
    let { children }: Props = $props();

    /**
     * define variable
     *
     * `open` only matters below the lg breakpoint, where the sidebar is an off-canvas drawer.
     */
    let open = $state(false);

    const appName = $derived(String(page.props.name ?? ''));
    const title = $derived(page.component);
</script>

<div class="app-shell">
    <Sidebar {appName} {open} onnavigate={() => (open = false)} />

    {#if open}
        <button type="button" class="app-backdrop" aria-label="Close navigation" onclick={() => (open = false)}></button>
    {/if}

    <div class="app-main">
        <Topbar {appName} {title} onmenu={() => (open = true)} />
        <main class="app-content">
            {@render children?.()}
        </main>
    </div>
</div>
