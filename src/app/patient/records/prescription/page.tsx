"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Pill, Clock, Calendar, CheckCircle2, RefreshCw } from "lucide-react";
import MedicationTrackerCalendar from "@/components/patient/MedicationTrackerCalendar";

/* ── Prescription data (2025 dates) ───────────────────────────── */
const PRESCRIPTIONS = [
  {
    id: "RX-001",
    name: "Amoxicillin 250mg",
    dosage: "1 tablet, 3x daily",
    startDate: "Jun 20, 2025",
    endDate: "Jul 30, 2025",
    doctor: "Dr. Sakshi Deshmukh",
    status: "Active" as const,
    nextDose: 120,
    refillsLeft: 2,
  },
  {
    id: "RX-002",
    name: "Lisinopril 10mg",
    dosage: "1 tablet, daily",
    startDate: "May 15, 2025",
    endDate: "Ongoing",
    doctor: "Dr. Rishabh Rai",
    status: "Active" as const,
    nextDose: 480,
    refillsLeft: 5,
  },
  {
    id: "RX-003",
    name: "Ibuprofen 400mg",
    dosage: "As needed, max 3x daily",
    startDate: "Jun 18, 2025",
    endDate: "Jun 25, 2025",
    doctor: "Dr. Pratik Bhopi",
    status: "Completed" as const,
    nextDose: 0,
    refillsLeft: 0,
  },
];

/* ── localStorage persistence helpers ─────────────────────────── */
const TAKEN_STORAGE_KEY = "cavista_prescription_taken";

/** Structure: { "2025-07-17": ["RX-001","RX-002"], … } */
function loadTakenHistory(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(TAKEN_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveTakenHistory(data: Record<string, string[]>) {
  localStorage.setItem(TAKEN_STORAGE_KEY, JSON.stringify(data));
}

function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

/* ── Date helpers ──────────────────────────────────────────────── */
function parseDate(dateStr: string): Date | null {
  if (dateStr === "Ongoing") return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

/** Build a doseLog for one medication from the full taken history */
function buildDoseLog(
  rxId: string,
  startDate: string,
  endDate: string,
  history: Record<string, string[]>,
): Record<string, "taken" | "missed" | "pending"> {
  const log: Record<string, "taken" | "missed" | "pending"> = {};
  const start = parseDate(startDate);
  if (!start) return log;

  const end = parseDate(endDate) || new Date();
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const limit = end < today ? end : today;

  const todayKey = new Date().toISOString().split("T")[0];

  const current = new Date(start);
  current.setHours(0, 0, 0, 0);

  while (current <= limit) {
    const key = current.toISOString().split("T")[0];
    const takenOnDate = history[key] || [];
    if (takenOnDate.includes(rxId)) {
      log[key] = "taken";
    } else if (key === todayKey) {
      // Today: pending (blank) until patient marks or day ends
      log[key] = "pending";
    } else {
      // Past date not marked: missed
      log[key] = "missed";
    }
    current.setDate(current.getDate() + 1);
  }

  return log;
}

/* ── Countdown Timer ───────────────────────────────────────────── */
function CountdownTimer({ minutes }: { minutes: number }) {
  const [remaining, setRemaining] = useState(minutes * 60);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setInterval(
      () => setRemaining((r) => Math.max(0, r - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [remaining]);

  const hrs = Math.floor(remaining / 3600);
  const mins = Math.floor((remaining % 3600) / 60);
  const secs = remaining % 60;

  if (remaining <= 0)
    return <span className="text-green-600 font-bold text-sm">Due now</span>;

  return (
    <div className="flex items-center gap-2">
      <Clock size={14} className="text-teal-500" />
      <span className="font-mono text-sm font-bold text-slate-800">
        {String(hrs).padStart(2, "0")}:{String(mins).padStart(2, "0")}:
        {String(secs).padStart(2, "0")}
      </span>
    </div>
  );
}

/* ── Main Page ─────────────────────────────────────────────────── */
export default function PrescriptionPage() {
  const [takenHistory, setTakenHistory] = useState<Record<string, string[]>>(
    {},
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const todayKey = getTodayKey();
  const takenToday = takenHistory[todayKey] || [];

  // Load persisted dose history from localStorage on mount
  useEffect(() => {
    setTakenHistory(loadTakenHistory());
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const markTaken = useCallback(
    (rxId: string) => {
      setTakenHistory((prev) => {
        const todayDoses = prev[todayKey] || [];
        if (todayDoses.includes(rxId)) return prev;
        const updated = { ...prev, [todayKey]: [...todayDoses, rxId] };
        saveTakenHistory(updated);
        return updated;
      });

      const rx = PRESCRIPTIONS.find((p) => p.id === rxId);
      showToast(
        `✓ ${rx?.name ?? "Dose"} marked as taken — logged to calendar.`,
      );
    },
    [todayKey],
  );

  // Build medications enriched with real dose logs for the calendar
  const medsWithLogs = useMemo(() => {
    return PRESCRIPTIONS.map((rx) => ({
      ...rx,
      doseLog: buildDoseLog(rx.id, rx.startDate, rx.endDate, takenHistory),
    }));
  }, [takenHistory]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      {/* Toast notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-[100] bg-slate-900 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 max-w-sm animate-pulse">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          {toastMsg}
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Prescriptions
          </h1>
          <p className="text-slate-500 mt-1 font-medium">
            Track your medications and next dose timers. Doses persist across
            sessions.
          </p>
        </div>

        {/* Two-Column Layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT COLUMN — Prescription List (~65%) */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-teal-50 p-3 rounded-xl">
                  <Pill className="text-teal-600" size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Active
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    {PRESCRIPTIONS.filter((p) => p.status === "Active").length}{" "}
                    Medications
                  </p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-green-50 p-3 rounded-xl">
                  <CheckCircle2 className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Taken Today
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    {takenToday.length} Doses
                  </p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-amber-50 p-3 rounded-xl">
                  <RefreshCw className="text-amber-600" size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Refills Needed
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    {
                      PRESCRIPTIONS.filter(
                        (p) => p.refillsLeft <= 1 && p.status === "Active",
                      ).length
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Prescription Cards */}
            <div className="space-y-4">
              {PRESCRIPTIONS.map((rx) => (
                <div
                  key={rx.id}
                  className={`bg-white p-6 rounded-2xl border shadow-sm transition-all ${rx.status === "Active" ? "border-slate-100 hover:shadow-md" : "border-slate-50 opacity-60"}`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`p-3 rounded-xl shrink-0 ${rx.status === "Active" ? "bg-teal-50 text-teal-600" : "bg-slate-100 text-slate-400"}`}
                      >
                        <Pill size={22} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-bold text-slate-900">
                            {rx.name}
                          </h3>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${rx.status === "Active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}
                          >
                            {rx.status}
                          </span>
                          {takenToday.includes(rx.id) && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 uppercase">
                              ✓ Taken Today
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                          {rx.dosage}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} /> {rx.startDate} - {rx.endDate}
                          </span>
                          <span>{rx.doctor}</span>
                          {rx.status === "Active" && (
                            <span className="text-amber-600 font-bold">
                              {rx.refillsLeft} refills left
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {rx.status === "Active" && (
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                            Next Dose
                          </p>
                          <CountdownTimer minutes={rx.nextDose} />
                        </div>
                        <button
                          onClick={() => markTaken(rx.id)}
                          disabled={takenToday.includes(rx.id)}
                          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${takenToday.includes(rx.id) ? "bg-green-100 text-green-700 cursor-default" : "bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200"}`}
                        >
                          {takenToday.includes(rx.id)
                            ? "✓ Taken"
                            : "Mark as Taken"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN — Medication Tracker Calendar (~35%) */}
          <div className="lg:w-[340px] xl:w-[380px] shrink-0">
            <div className="lg:sticky lg:top-24">
              <MedicationTrackerCalendar medications={medsWithLogs} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
