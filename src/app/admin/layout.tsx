import { Shield, Users, Activity, Settings } from 'lucide-react';
import DashboardLayoutWrapper from '@/components/layout/DashboardLayoutWrapper';

const adminSidebarItems = [
    { label: 'User Management', href: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { label: 'Audit Logs', href: '/admin/audit', icon: <Activity className="w-5 h-5" /> },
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
