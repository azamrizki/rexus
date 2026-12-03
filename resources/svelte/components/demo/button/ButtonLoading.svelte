<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { Spinner } from '@/svelte/components/ui/spinner';
</script>

<Button size="sm" variant="outline" disabled>
    <Spinner />
    Submit
</Button>
