import {
  LayoutDashboard,
  Users,
  CalendarClock,
  FileBarChart,
  Stethoscope,
  UserCircle,
  History,
  Pill,
} from "lucide-react";
import DashboardLayoutWrapper from "@/components/layout/DashboardLayoutWrapper";

const doctorSidebarItems = [
  {
    label: "Dashboard",
    href: "/doctor",
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    label: "Appointments",
    href: "/doctor/appointments",
    icon: <CalendarClock className="w-5 h-5" />,
  },
  {
    label: "Patient Directory",
    href: "/doctor/directory",
    icon: <Users className="w-5 h-5" />,
  },
  {
    label: "Records",
    href: "/doctor/history",
    icon: <FileBarChart className="w-5 h-5" />,
    children: [
      {
        label: "History & Sync",
        href: "/doctor/history",
        icon: <History className="w-4 h-4" />,
      },
      {
        label: "Consultation",
        href: "/doctor/consultation/101",
        icon: <Stethoscope className="w-4 h-4" />,
      },
      {
        label: "Prescription Tracker",
        href: "/doctor/records/prescriptions",
        icon: <Pill className="w-4 h-4" />,
      },
    ],
  },
  {
    label: "Profile Settings",
    href: "/doctor/profile",
    icon: <UserCircle className="w-5 h-5" />,
  },
];

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayoutWrapper
      sidebarItems={doctorSidebarItems}
      roleLabel="Doctor"
      userName="Doctor"
    >
      {children}
    </DashboardLayoutWrapper>
  );
}
