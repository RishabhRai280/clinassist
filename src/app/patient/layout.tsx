import { LayoutDashboard, User, Calendar, FileBarChart, HeartPulse } from 'lucide-react';
import DashboardLayoutWrapper from '@/components/layout/DashboardLayoutWrapper';

const patientSidebarItems = [
    { label: 'Dashboard', href: '/patient', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Appointments', href: '/patient/appointments', icon: <Calendar className="w-5 h-5" /> },
    { label: 'Reports', href: '/patient/records', icon: <FileBarChart className="w-5 h-5" /> },
    { label: 'Care Plan', href: '/patient/care-plan', icon: <HeartPulse className="w-5 h-5" /> },
    { label: 'Profile', href: '/patient/profile', icon: <User className="w-5 h-5" /> }
];

export default function PatientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <DashboardLayoutWrapper sidebarItems={patientSidebarItems} roleLabel="Patient">
            {children}
        </DashboardLayoutWrapper>
    );
}
