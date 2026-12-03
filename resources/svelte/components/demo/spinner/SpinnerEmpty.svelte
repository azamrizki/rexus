<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/svelte/components/ui/empty';
    import { Spinner } from '@/svelte/components/ui/spinner';
</script>

<Empty class="w-full">
    <EmptyHeader>
        <EmptyMedia variant="icon">
            <Spinner />
        </EmptyMedia>
        <EmptyTitle>Processing your request</EmptyTitle>
        <EmptyDescription>Please wait while we process your request. Do not refresh the page.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
        <Button variant="outline" size="sm">Cancel</Button>
    </EmptyContent>
</Empty>
