<script lang="ts">
    /**
     * define import
     */
    import type { IconName } from '@/svelte/components/ui/icon';

    import { demoGroups } from '@/svelte/components/demo/registry';
    import { Avatar, AvatarFallback, AvatarImage } from '@/svelte/components/ui/avatar';
    import { Badge } from '@/svelte/components/ui/badge';
    import { Button } from '@/svelte/components/ui/button';
    import { Icon } from '@/svelte/components/ui/icon';
    import { ScrollArea } from '@/svelte/components/ui/scroll-area';

    /**
     * define types
     */
    interface NavItem {
        title: string;
        href: string;
        icon: IconName;
    }

    interface Props {
        appName: string;
        open?: boolean;
        onnavigate?: () => void;
    }

    /**
     * define props
     */
    let { appName, open = false, onnavigate }: Props = $props();

    /**
     * define variable
     *
     * The platform entries jump to the dashboard's own sections; the component entries jump to
     * each component's block in the gallery at the bottom of the dashboard.
     */
    const platform: NavItem[] = [
        { title: 'Overview', href: '#overview', icon: 'layout-dashboard' },
        { title: 'Analytics', href: '#analytics', icon: 'chart-column' },
        { title: 'Customers', href: '#customers', icon: 'users' },
        { title: 'Settings', href: '#settings', icon: 'settings' },
    ];
</script>

<aside class="app-sidebar" data-state={open ? 'open' : 'closed'}>
    <div class="sidebar-header">
        <a href="/" class="sidebar-brand" onclick={onnavigate}>
            <span class="sidebar-brand-logo">
                <Icon name="layers" class="size-4" />
            </span>
            <span class="sidebar-brand-text">
                <span class="sidebar-brand-name">{appName}</span>
                <span class="sidebar-brand-caption">Svelte 5 · new-york-v4</span>
            </span>
        </a>
    </div>

    <ScrollArea class="sidebar-content">
        <nav class="sidebar-group" aria-label="Platform">
            <p class="sidebar-group-label">Platform</p>
            {#each platform as item (item.href)}
                <a href={item.href} class="sidebar-link" onclick={onnavigate}>
                    <Icon name={item.icon} />
                    <span>{item.title}</span>
                </a>
            {/each}
        </nav>

        <nav class="sidebar-group" aria-label="Components">
            <p class="sidebar-group-label">Components</p>
            {#each demoGroups as group (group.name)}
                <a href="#component-{group.name}" class="sidebar-link" onclick={onnavigate}>
                    <Icon name="component" />
                    <span class="capitalize">{group.name.replaceAll('-', ' ')}</span>
                    <Badge variant="secondary" class="sidebar-link-count">{group.examples.length}</Badge>
                </a>
            {/each}
        </nav>
    </ScrollArea>

    <div class="sidebar-footer">
        <Avatar class="rounded-lg">
            <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
            <AvatarFallback class="rounded-lg">CN</AvatarFallback>
        </Avatar>
        <div class="sidebar-user">
            <span class="sidebar-user-name">shadcn</span>
            <span class="sidebar-user-email">m@example.com</span>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Log out">
            <Icon name="log-out" />
        </Button>
    </div>
</aside>
