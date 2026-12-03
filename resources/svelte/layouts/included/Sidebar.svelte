<script lang="ts">
    /**
     * define import
     */
    import type { IconName } from '@/svelte/components/ui/icon';

    import { demoGroups } from '@/svelte/components/demo/registry';
    import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/svelte/components/ui/collapsible';
    import { Icon } from '@/svelte/components/ui/icon';
    import {
        Sidebar,
        SidebarContent,
        SidebarFooter,
        SidebarGroup,
        SidebarGroupLabel,
        SidebarHeader,
        SidebarMenu,
        SidebarMenuButton,
        SidebarMenuItem,
        SidebarMenuSub,
        SidebarMenuSubButton,
        SidebarMenuSubItem,
        SidebarRail,
        useSidebar,
    } from '@/svelte/components/ui/sidebar';

    import NavUser from './NavUser.svelte';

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
    }

    /**
     * define props
     */
    let { appName }: Props = $props();

    /**
     * define injection
     */
    const sidebar = useSidebar();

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

    const user = { name: 'shadcn', email: 'm@example.com', avatar: 'https://github.com/shadcn.png' };

    /**
     * close the mobile sheet once a link is followed, so the section it jumps to is visible
     */
    function navigate() {
        sidebar.setOpenMobile(false);
    }
</script>

<Sidebar collapsible="icon">
    <SidebarHeader class="app-sidebar-header">
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip={appName}>
                    {#snippet child({ props })}
                        <a href="/" {...props} onclick={navigate}>
                            <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                <Icon name="layers" class="size-4" />
                            </div>
                            <div class="grid flex-1 text-left text-sm leading-tight">
                                <span class="truncate font-medium">{appName}</span>
                                <span class="truncate text-xs">Svelte 5 · new-york-v4</span>
                            </div>
                        </a>
                    {/snippet}
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
        <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {#each platform as item (item.href)}
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip={item.title}>
                            {#snippet child({ props })}
                                <a href={item.href} {...props} onclick={navigate}>
                                    <Icon name={item.icon} />
                                    <span>{item.title}</span>
                                </a>
                            {/snippet}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                {/each}

                <Collapsible defaultOpen class="group/collapsible">
                    {#snippet child({ props })}
                        <SidebarMenuItem {...props}>
                            <CollapsibleTrigger>
                                {#snippet child({ props })}
                                    <SidebarMenuButton {...props} tooltip="Components">
                                        <Icon name="component" />
                                        <span>Components</span>
                                        <Icon name="chevron-right" class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                    </SidebarMenuButton>
                                {/snippet}
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <SidebarMenuSub>
                                    {#each demoGroups as group (group.name)}
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton>
                                                {#snippet child({ props })}
                                                    <a href="#component-{group.name}" {...props} onclick={navigate}>
                                                        <span class="capitalize">{group.name.replaceAll('-', ' ')}</span>
                                                    </a>
                                                {/snippet}
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    {/each}
                                </SidebarMenuSub>
                            </CollapsibleContent>
                        </SidebarMenuItem>
                    {/snippet}
                </Collapsible>
            </SidebarMenu>
        </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
        <NavUser {user} />
    </SidebarFooter>
    <SidebarRail />
</Sidebar>
