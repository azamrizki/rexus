<script lang="ts">
    /**
     * define import
     */
    import type { HTMLFormAttributes } from 'svelte/elements';

    import { Icon } from '@/svelte/components/ui/icon';
    import { Label } from '@/svelte/components/ui/label';
    import { SidebarInput } from '@/svelte/components/ui/sidebar';

    /**
     * define props
     */
    let { ...rest }: HTMLFormAttributes = $props();
</script>

<form {...rest}>
    <div class="relative">
        <Label for="search" class="sr-only">Search</Label>
        <SidebarInput id="search" placeholder="Type to search..." class="h-8 pl-7" />
        <Icon name="search" class="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
    </div>
</form>
