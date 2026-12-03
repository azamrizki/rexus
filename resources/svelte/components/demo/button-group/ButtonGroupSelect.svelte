<script lang="ts">
    /**
     * define import
     */
    import { Button } from '@/svelte/components/ui/button';
    import { ButtonGroup } from '@/svelte/components/ui/button-group';
    import { Icon } from '@/svelte/components/ui/icon';
    import { Input } from '@/svelte/components/ui/input';
    import { Select, SelectContent, SelectItem, SelectTrigger } from '@/svelte/components/ui/select';

    /**
     * define variable
     */
    const CURRENCIES = [
        { value: '$', label: 'US Dollar' },
        { value: '€', label: 'Euro' },
        { value: '£', label: 'British Pound' },
    ];

    let currency = $state('$');
</script>

<ButtonGroup>
    <ButtonGroup>
        <Select bind:value={currency}>
            <SelectTrigger class="font-mono">{currency}</SelectTrigger>
            <SelectContent class="min-w-24">
                {#each CURRENCIES as item (item.value)}
                    <SelectItem value={item.value}>
                        {item.value}{' '}
                        <span class="text-muted-foreground">{item.label}</span>
                    </SelectItem>
                {/each}
            </SelectContent>
        </Select>
        <Input placeholder="10.00" pattern="[0-9]*" />
    </ButtonGroup>
    <ButtonGroup>
        <Button aria-label="Send" size="icon" variant="outline">
            <Icon name="arrow-right" />
        </Button>
    </ButtonGroup>
</ButtonGroup>
