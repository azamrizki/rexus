<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { ButtonGroup } from '@/svelte/components/ui/button-group';
    import { Icon } from '@/svelte/components/ui/icon';
    import { Input } from '@/svelte/components/ui/input';
</script>

<ButtonGroup>
    <Input placeholder="Search..." />
    <Button variant="outline" aria-label="Search">
        <Icon name="search" />
    </Button>
</ButtonGroup>
