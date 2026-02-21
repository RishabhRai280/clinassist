import { LayoutDashboard, Users, CalendarClock, History } from 'lucide-react';
import DashboardLayoutWrapper from '@/components/layout/DashboardLayoutWrapper';

const doctorSidebarItems = [
    { label: 'Profile', href: '/doctor/profile', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Patient Directory', href: '/doctor/directory', icon: <Users className="w-5 h-5" /> },
    { label: 'Appointments', href: '/doctor/appointments', icon: <CalendarClock className="w-5 h-5" /> },
    { label: 'History & Sync', href: '/doctor/history', icon: <History className="w-5 h-5" /> }
];

export default function DoctorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <DashboardLayoutWrapper sidebarItems={doctorSidebarItems} roleLabel="Doctor">
            {children}
        </DashboardLayoutWrapper>
    );
}
