<script lang="ts">
    /**
     * define import
     */
    import { Alert, AlertDescription, AlertTitle } from '@/svelte/components/ui/alert';
    import { Icon } from '@/svelte/components/ui/icon';
</script>

<Alert variant="destructive">
    <Icon name="circle-exclamation-point" />
    <AlertTitle>Error</AlertTitle>
    <AlertDescription>Your session has expired. Please log in again.</AlertDescription>
</Alert>
