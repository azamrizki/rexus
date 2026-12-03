<script lang="ts">
    /**
     * define import
     */
    import type { HTMLFormAttributes } from 'svelte/elements';

    import { Icon } from '@/svelte/components/ui/icon';
    import { Label } from '@/svelte/components/ui/label';
    import { SidebarGroup, SidebarGroupContent, SidebarInput } from '@/svelte/components/ui/sidebar';

    /**
     * define props
     */
    let { ...rest }: HTMLFormAttributes = $props();
</script>

<form {...rest}>
    <SidebarGroup class="py-0">
        <SidebarGroupContent class="relative">
            <Label for="search" class="sr-only">Search</Label>
            <SidebarInput id="search" placeholder="Search the docs..." class="pl-8" />
            <Icon name="search" class="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
        </SidebarGroupContent>
    </SidebarGroup>
</form>
