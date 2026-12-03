<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { Input } from '@/svelte/components/ui/input';
</script>

<div class="flex w-full max-w-sm items-center gap-2">
    <Input type="email" placeholder="Email" />
    <Button type="submit" variant="outline">Subscribe</Button>
</div>
