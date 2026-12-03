<script lang="ts">
    /**
     * define import
     */
    import { Input } from '@/svelte/components/ui/input';
    import { Label } from '@/svelte/components/ui/label';
</script>

<div class="grid w-full max-w-sm items-center gap-3">
    <Label for="picture">Picture</Label>
    <Input id="picture" type="file" />
</div>
