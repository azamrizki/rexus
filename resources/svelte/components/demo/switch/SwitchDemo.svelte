<script lang="ts">
    /**
     * define import
     */
    import { Label } from '@/svelte/components/ui/label';
    import { Switch } from '@/svelte/components/ui/switch';
</script>

<div class="flex items-center space-x-2">
    <Switch id="airplane-mode" />
    <Label for="airplane-mode">Airplane Mode</Label>
</div>
