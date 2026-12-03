<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { ButtonGroup, ButtonGroupSeparator } from '@/svelte/components/ui/button-group';
    import { Icon } from '@/svelte/components/ui/icon';
</script>

<ButtonGroup>
    <Button variant="secondary">Button</Button>
    <ButtonGroupSeparator />
    <Button size="icon" variant="secondary">
        <Icon name="tabler:plus" />
    </Button>
</ButtonGroup>
