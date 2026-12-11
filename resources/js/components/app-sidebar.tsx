import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { Banknote, BarChart3, Building2, ClipboardCheck, FileSpreadsheet, LayoutGrid } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'GIS Command Center',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'School Sites (272)',
        href: '/sites',
        icon: Building2,
    },
    {
        title: 'Contracts & BOQs',
        href: '/contracts',
        icon: FileSpreadsheet,
    },
    {
        title: 'IPC Valuations',
        href: '/ipcs',
        icon: Banknote,
    },
    {
        title: 'Field & E&S Audits',
        href: '/inspections',
        icon: ClipboardCheck,
    },
    {
        title: 'Donor Reports & Audit',
        href: '/reports',
        icon: BarChart3,
    },
];

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
