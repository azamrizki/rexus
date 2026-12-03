<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { ButtonGroup } from '@/svelte/components/ui/button-group';
    import { Icon } from '@/svelte/components/ui/icon';
</script>

<ButtonGroup orientation="vertical" aria-label="Media controls" class="h-fit">
    <Button variant="outline" size="icon">
        <Icon name="plus" />
    </Button>
    <Button variant="outline" size="icon">
        <Icon name="minus" />
    </Button>
</ButtonGroup>
