<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { ButtonGroup, ButtonGroupSeparator as Separator } from '@/svelte/components/ui/button-group';
</script>

<ButtonGroup>
    <Button variant="secondary" size="sm">Copy</Button>
    <Separator />
    <Button variant="secondary" size="sm">Paste</Button>
</ButtonGroup>
