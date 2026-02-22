"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { DoctorPrescriptionView, FollowUpEmail } from "@/types/prescription";

const MOCK_PATIENT_PRESCRIPTIONS: DoctorPrescriptionView[] = [
  {
    id: "RX-101",
    patientName: "Ranjeet Choudhary",
    patientId: "PAT-001",
    medication: "Amoxicillin 500mg",
    dosage: "Twice daily",
    courseDuration: "Jun 1 – Jun 14",
    status: "Active",
    adherence: 92,
    followUpResponse: "Not Yet Sent",
    dosesTaken: 22,
    totalDoses: 28,
  },
  {
    id: "RX-102",
    patientName: "Snehal Patil",
    patientId: "PAT-002",
    medication: "Metformin 850mg",
    dosage: "Once daily",
    courseDuration: "May 15 – Aug 15",
    status: "Active",
    adherence: 88,
    followUpResponse: "Not Yet Sent",
    dosesTaken: 27,
    totalDoses: 31,
  },
  {
    id: "RX-103",
    patientName: "Pratik Bhopi",
    patientId: "PAT-003",
    medication: "Ibuprofen 400mg",
    dosage: "As needed",
    courseDuration: "May 1 – May 31",
    status: "Completed",
    adherence: 78,
    followUpResponse: "Feeling Better",
    dosesTaken: 23,
    totalDoses: 30,
  },
  {
    id: "RX-104",
    patientName: "Anjali Sharma",
    patientId: "PAT-004",
    medication: "Lisinopril 10mg",
    dosage: "Once daily",
    courseDuration: "Apr 10 – Jul 10",
    status: "Active",
    adherence: 95,
    followUpResponse: "Not Yet Sent",
    dosesTaken: 56,
    totalDoses: 60,
  },
  {
    id: "RX-105",
    patientName: "Rishabh Rai",
    patientId: "PAT-005",
    medication: "Ciprofloxacin 250mg",
    dosage: "Twice daily",
    courseDuration: "May 20 – Jun 3",
    status: "Completed",
    adherence: 64,
    followUpResponse: "Needs Revisit",
    dosesTaken: 18,
    totalDoses: 28,
  },
  {
    id: "RX-106",
    patientName: "Pooja Reddy",
    patientId: "PAT-006",
    medication: "Omeprazole 20mg",
    dosage: "Once daily before breakfast",
    courseDuration: "Jun 5 – Jun 19",
    status: "Active",
    adherence: 85,
    followUpResponse: "Not Yet Sent",
    dosesTaken: 6,
    totalDoses: 7,
  },
];

const MOCK_FOLLOWUPS: FollowUpEmail[] = [
  {
    id: "FU-001",
    patientId: "PAT-003",
    patientName: "Pratik Bhopi",
    prescriptions: [],
    token: "tok-abc123",
    tokenExpiresAt: "2025-06-15T00:00:00Z",
    triggerDate: "2025-06-01",
    sentAt: "2025-06-01T10:00:00Z",
    status: "RESPONDED",
    response: "FEELING_BETTER",
    respondedAt: "2025-06-01T14:23:00Z",
  },
  {
    id: "FU-002",
    patientId: "PAT-005",
    patientName: "Rishabh Rai",
    prescriptions: [],
    token: "tok-def456",
    tokenExpiresAt: "2025-06-20T00:00:00Z",
    triggerDate: "2025-06-04",
    sentAt: "2025-06-04T09:00:00Z",
    status: "RESPONDED",
    response: "NEEDS_REVISIT",
    respondedAt: "2025-06-04T16:45:00Z",
  },
  {
    id: "FU-003",
    patientId: "PAT-002",
    patientName: "Snehal Patil",
    prescriptions: [],
    token: "tok-ghi789",
    tokenExpiresAt: "2025-09-01T00:00:00Z",
    triggerDate: "2025-08-16",
    status: "PENDING",
  },
];

type FilterStatus = "All" | "Active" | "Completed" | "Missed Doses";
type Tab = "prescriptions" | "followups";

interface UseDoctorPrescriptionsReturn {
  // Data
  prescriptions: DoctorPrescriptionView[];
  followups: FollowUpEmail[];
  filteredPrescriptions: DoctorPrescriptionView[];

  // State
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterStatus: FilterStatus;
  setFilterStatus: (s: FilterStatus) => void;
  activeTab: Tab;
  setActiveTab: (t: Tab) => void;
  expandedRow: string | null;
  setExpandedRow: (id: string | null) => void;
  loading: boolean;
  error: string | null;

  // Stats
  stats: {
    activePrescriptions: number;
    patientsOnMedication: number;
    avgAdherence: number;
    pendingFollowups: number;
  };

  // Actions
  toggleRow: (id: string) => void;
  sendReminder: (prescriptionId: string) => void;
}

export function useDoctorPrescriptions(): UseDoctorPrescriptionsReturn {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prescriptions, setPrescriptions] = useState<DoctorPrescriptionView[]>([]);
  const [followups, setFollowups] = useState<FollowUpEmail[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [activeTab, setActiveTab] = useState<Tab>("prescriptions");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setPrescriptions(MOCK_PATIENT_PRESCRIPTIONS);
        setFollowups(MOCK_FOLLOWUPS);
        setLoading(false);
      } catch {
        setError("Failed to load prescriptions");
        setLoading(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter((rx) => {
      const matchesSearch =
        searchQuery === "" ||
        rx.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rx.medication.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesFilter =
        filterStatus === "All" || rx.status === filterStatus;

      return matchesSearch && matchesFilter;
    });
  }, [prescriptions, searchQuery, filterStatus]);

  const stats = useMemo(() => {
    const active = prescriptions.filter((rx) => rx.status === "Active").length;
    const uniquePatients = new Set(
      prescriptions.filter((rx) => rx.status === "Active").map((rx) => rx.patientId),
    ).size;
    const totalAdherence = prescriptions.reduce(
      (sum, rx) => sum + rx.adherence,
      0,
    );
    const avgAdherence =
      prescriptions.length > 0
        ? Math.round(totalAdherence / prescriptions.length)
        : 0;
    const pending = followups.filter((f) => f.status === "PENDING").length;

    return {
      activePrescriptions: active,
      patientsOnMedication: uniquePatients,
      avgAdherence,
      pendingFollowups: pending,
    };
  }, [prescriptions, followups]);

  const toggleRow = useCallback(
    (id: string) => {
      setExpandedRow((prev) => (prev === id ? null : id));
    },
    [],
  );

  const sendReminder = useCallback((prescriptionId: string) => {
    // In production, this would call the API to send a reminder email
    console.log(`[ClinAssist] Sending reminder for prescription: ${prescriptionId}`);
    // Returns the message so the calling component can display a toast
    return `Reminder sent for prescription ${prescriptionId}`;
  }, []);

  return {
    prescriptions,
    followups,
    filteredPrescriptions,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    activeTab,
    setActiveTab,
    expandedRow,
    setExpandedRow,
    loading,
    error,
    stats,
    toggleRow,
    sendReminder,
  };
}
