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
import { useRole } from '@/hooks/use-role';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    Banknote,
    BarChart3,
    Briefcase,
    Building2,
    ClipboardCheck,
    FileSpreadsheet,
    LayoutGrid,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { hasRole, primaryRole } = useRole();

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
        ...(hasRole('contractor', 'supervising_consultant', 'quantity_surveyor', 'project_engineer', 'finance_officer', 'donor_observer')
            ? [
                  {
                      title: 'IPC Valuations',
                      href: '/ipcs',
                      icon: Banknote,
                  },
              ]
            : []),
        ...(hasRole('supervising_consultant', 'project_engineer', 'safeguards_specialist', 'lga_focal_person', 'contractor', 'me_officer')
            ? [
                  {
                      title: 'Field & E&S Audits',
                      href: '/inspections',
                      icon: ClipboardCheck,
                  },
              ]
            : []),
        {
            title: 'Donor Reports & Audit',
            href: '/reports',
            icon: BarChart3,
        },
        ...(hasRole('procurement_officer', 'project_coordinator', 'system_admin')
            ? [
                  {
                      title: 'Contractors & Firms',
                      href: '/organizations',
                      icon: Briefcase,
                  },
              ]
            : []),
        ...(hasRole('system_admin', 'project_coordinator')
            ? [
                  {
                      title: 'ROOSC Staff & Roles',
                      href: '/users',
                      icon: Users,
                  },
              ]
            : []),
    ];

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
                <div className="px-3 py-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase group-data-[collapsible=icon]:hidden">
                    Role: {primaryRole.replace(/_/g, ' ')}
                </div>
                <NavFooter items={[]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
