<script lang="ts">
    /**
     * define import
     */
    import { Badge } from '@/svelte/components/ui/badge';
    import { Spinner } from '@/svelte/components/ui/spinner';
</script>

<div class="flex items-center gap-4 [--radius:1.2rem]">
    <Badge>
        <Spinner />
        Syncing
    </Badge>
    <Badge variant="secondary">
        <Spinner />
        Updating
    </Badge>
    <Badge variant="outline">
        <Spinner />
        Processing
    </Badge>
</div>
