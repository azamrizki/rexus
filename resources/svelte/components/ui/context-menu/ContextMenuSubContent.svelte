<script lang="ts">
    /**
     * define import
     */
    import type { ComponentProps } from 'svelte';

    import { MenuSubContent } from '@/svelte/components/primitive/menu';
    import { menuCssVars } from '@/svelte/composables/useMenu.svelte';

    /**
     * define types
     */
    type Props = ComponentProps<typeof MenuSubContent>;

    /**
     * define props
     */
    let { ref = $bindable(null), class: className, ...rest }: Props = $props();
</script>

<MenuSubContent
    bind:ref
    data-slot="context-menu-sub-content"
    class={['ui-context-menu-sub-content', className]}
    cssVars={menuCssVars('context-menu')}
    {...rest}
/>
