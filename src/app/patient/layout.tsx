"use client";

import {
  LayoutDashboard,
  Calendar,
  FileBarChart,
  HeartPulse,
  TrendingUp,
  FileText,
  Pill,
  Sparkles,
  UserCircle,
} from "lucide-react";
import DashboardLayoutWrapper from "@/components/layout/DashboardLayoutWrapper";
import { useAuth } from "@/context/AuthContext";

const patientSidebarItems = [
  {
    label: "Dashboard",
    href: "/patient",
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    label: "Health Companion",
    href: "/patient/health-companion",
    icon: <Sparkles className="w-5 h-5" />,
  },
  {
    label: "Appointments",
    href: "/patient/appointments",
    icon: <Calendar className="w-5 h-5" />,
  },
  {
    label: "Records",
    href: "/patient/records",
    icon: <FileBarChart className="w-5 h-5" />,
    children: [
      {
        label: "Analytics & Summary",
        href: "/patient/records",
        icon: <TrendingUp className="w-4 h-4" />,
      },
      {
        label: "Documents (ICD)",
        href: "/patient/records/documents",
        icon: <FileText className="w-4 h-4" />,
      },
      {
        label: "Prescription",
        href: "/patient/records/prescription",
        icon: <Pill className="w-4 h-4" />,
      },
    ],
  },
  {
    label: "Care Plans",
    href: "/patient/care-plan",
    icon: <HeartPulse className="w-5 h-5" />,
  },
  {
    label: "Profile Settings",
    href: "/patient/profile",
    icon: <UserCircle className="w-5 h-5" />,
  },
];

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userProfile } = useAuth();

  return (
    <DashboardLayoutWrapper
      sidebarItems={patientSidebarItems}
      roleLabel="Patient"
      userName="Ranjeet Choudhary"
    >
      {children}
    </DashboardLayoutWrapper>
  );
}
