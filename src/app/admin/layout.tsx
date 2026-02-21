import { LayoutDashboard, Users, FileBarChart, Settings } from 'lucide-react';
import DashboardLayoutWrapper from '@/components/layout/DashboardLayoutWrapper';

const adminSidebarItems = [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'User Management', href: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { label: 'Reports', href: '/admin/audit', icon: <FileBarChart className="w-5 h-5" /> },
    { label: 'Global Settings', href: '/admin/settings', icon: <Settings className="w-5 h-5" /> }
];

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <DashboardLayoutWrapper sidebarItems={adminSidebarItems} roleLabel="System Admin">
            {children}
        </DashboardLayoutWrapper>
    );
}
