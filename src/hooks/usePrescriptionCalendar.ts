"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Prescription,
  PrescriptionDose,
  CalendarDayData,
  DoseStatus,
} from "@/types/prescription";

// Generate mock dose log for a given prescription
function generateMockDoseLog(prescription: Prescription): PrescriptionDose[] {
  const doses: PrescriptionDose[] = [];
  const start = new Date(prescription.startDate);
  const end = new Date(prescription.endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let doseId = 1;
  const current = new Date(start);

  while (current <= end) {
    const isFuture = current > today;
    let status: DoseStatus = "UPCOMING";

    if (!isFuture) {
      // 85% chance of taken, 10% missed, 5% skipped
      const rand = Math.random();
      if (rand < 0.85) status = "TAKEN";
      else if (rand < 0.95) status = "MISSED";
      else status = "SKIPPED";
    }

    doses.push({
      id: `${prescription.id}-dose-${doseId}`,
      prescriptionId: prescription.id,
      scheduledAt: current.toISOString(),
      status,
      takenAt: status === "TAKEN" ? current.toISOString() : undefined,
    });

    doseId++;
    current.setDate(current.getDate() + 1);
  }

  return doses;
}

interface UsePrescriptionCalendarReturn {
  prescriptions: Prescription[];
  calendarData: Map<string, CalendarDayData>;
  currentMonth: Date;
  setCurrentMonth: (date: Date) => void;
  loading: boolean;
  error: string | null;
  stats: {
    activeMedications: number;
    takenToday: number;
    refillsNeeded: number;
    overallAdherence: number;
  };
}

export function usePrescriptionCalendar(): UsePrescriptionCalendarReturn {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    // Simulate API fetch delay
    const timer = setTimeout(() => {
      try {
        const mockPrescriptions: Prescription[] = [
          {
            id: "RX-001",
            name: "Amoxicillin",
            dosage: "250mg",
            frequency: "Twice daily",
            startDate: "2025-06-01",
            endDate: "2025-06-14",
            doctor: "Dr. Sakshi Deshmukh",
            status: "Active",
            refillsLeft: 2,
            nextDose: 120,
            isOngoing: false,
            totalDoses: 28,
            dosesTaken: 0,
            adherenceRate: 0,
            doses: [],
          },
          {
            id: "RX-002",
            name: "Lisinopril",
            dosage: "10mg",
            frequency: "Once daily",
            startDate: "2025-05-15",
            endDate: "2025-08-15",
            doctor: "Dr. Rishabh Rai",
            status: "Active",
            refillsLeft: 0,
            nextDose: 45,
            isOngoing: true,
            totalDoses: 92,
            dosesTaken: 0,
            adherenceRate: 0,
            doses: [],
          },
          {
            id: "RX-003",
            name: "Ibuprofen",
            dosage: "400mg",
            frequency: "As needed",
            startDate: "2025-05-01",
            endDate: "2025-05-31",
            doctor: "Dr. Pratik Bhopi",
            status: "Completed",
            refillsLeft: 0,
            nextDose: 0,
            isOngoing: false,
            totalDoses: 30,
            dosesTaken: 0,
            adherenceRate: 0,
            doses: [],
          },
        ];

        // Generate dose logs and compute stats
        const withDoses = mockPrescriptions.map((rx) => {
          const doses = generateMockDoseLog(rx);
          const taken = doses.filter((d) => d.status === "TAKEN").length;
          const total = doses.filter((d) => d.status !== "UPCOMING").length;
          return {
            ...rx,
            doses,
            dosesTaken: taken,
            totalDoses: rx.totalDoses,
            adherenceRate: total > 0 ? Math.round((taken / total) * 100) : 0,
          };
        });

        setPrescriptions(withDoses);
        setLoading(false);
      } catch {
        setError("Failed to load prescriptions");
        setLoading(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  // Build calendar data map (key = "YYYY-MM-DD")
  const calendarData = useMemo(() => {
    const map = new Map<string, CalendarDayData>();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    prescriptions.forEach((rx) => {
      rx.doses.forEach((dose) => {
        const d = new Date(dose.scheduledAt);
        d.setHours(0, 0, 0, 0);
        const key = d.toISOString().split("T")[0];

        const existing = map.get(key) || {
          date: d,
          doses: [],
          allTaken: true,
          anyMissed: false,
          hasDoses: false,
          isFuture: d > today,
          isToday: d.getTime() === today.getTime(),
          medications: [],
        };

        existing.doses.push(dose);
        existing.hasDoses = true;

        if (dose.status !== "TAKEN" && dose.status !== "UPCOMING") {
          existing.allTaken = false;
        }
        if (dose.status === "MISSED") {
          existing.anyMissed = true;
        }
        if (!existing.medications.includes(rx.name)) {
          existing.medications.push(rx.name);
        }

        map.set(key, existing);
      });
    });

    return map;
  }, [prescriptions]);

  // Computed stats
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = today.toISOString().split("T")[0];
    const todayData = calendarData.get(todayKey);

    const activeMedications = prescriptions.filter(
      (rx) => rx.status === "Active",
    ).length;
    const takenToday = todayData
      ? todayData.doses.filter((d) => d.status === "TAKEN").length
      : 0;
    const refillsNeeded = prescriptions.filter(
      (rx) => rx.refillsLeft === 0 && rx.status === "Active",
    ).length;

    const totalTaken = prescriptions.reduce((sum, rx) => sum + rx.dosesTaken, 0);
    const totalDoses = prescriptions.reduce(
      (sum, rx) =>
        sum + rx.doses.filter((d) => d.status !== "UPCOMING").length,
      0,
    );
    const overallAdherence =
      totalDoses > 0 ? Math.round((totalTaken / totalDoses) * 100) : 0;

    return { activeMedications, takenToday, refillsNeeded, overallAdherence };
  }, [prescriptions, calendarData]);

  return {
    prescriptions,
    calendarData,
    currentMonth,
    setCurrentMonth,
    loading,
    error,
    stats,
  };
}
