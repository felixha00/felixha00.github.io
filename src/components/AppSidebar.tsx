import { CalendarBlankIcon, HouseIcon, TrayIcon, MagnifyingGlassIcon, GearIcon } from "@phosphor-icons/react/ssr"

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"

// Menu items.
const items = [
    {
        title: "Home",
        url: "#",
        icon: HouseIcon,
    },
    {
        title: "Inbox",
        url: "#",
        icon: TrayIcon,
    },
    {
        title: "Calendar",
        url: "#",
        icon: CalendarBlankIcon,
    },
    {
        title: "Search",
        url: "#",
        icon: MagnifyingGlassIcon,
    },
    {
        title: "Settings",
        url: "#",
        icon: GearIcon,
    },
]

export function AppSidebar() {
    return (
        <Sidebar side="left" variant="floating" collapsible="icon">
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Application</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild>
                                        <a href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}