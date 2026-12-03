<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { Tooltip, TooltipContent, TooltipTrigger } from '@/svelte/components/ui/tooltip';
</script>

<Tooltip>
    <TooltipTrigger>
        {#snippet child({ props })}
            <Button variant="outline" {...props}>Hover</Button>
        {/snippet}
    </TooltipTrigger>
    <TooltipContent>
        <p>Add to library</p>
    </TooltipContent>
</Tooltip>
