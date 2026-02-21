"use client";

import React, { useState, useEffect } from "react";
import { Pill, Clock, Calendar, CheckCircle2, RefreshCw } from "lucide-react";
import MedicationTrackerCalendar from "@/components/patient/MedicationTrackerCalendar";

const PRESCRIPTIONS = [
  {
    id: "RX-001",
    name: "Amoxicillin 250mg",
    dosage: "1 tablet, 3x daily",
    startDate: "Oct 20, 2024",
    endDate: "Oct 30, 2024",
    doctor: "Dr. Sakshi Deshmukh",
    status: "Active",
    nextDose: 120,
    refillsLeft: 2,
  },
  {
    id: "RX-002",
    name: "Lisinopril 10mg",
    dosage: "1 tablet, daily",
    startDate: "Aug 15, 2024",
    endDate: "Ongoing",
    doctor: "Dr. Rishabh Rai",
    status: "Active",
    nextDose: 480,
    refillsLeft: 5,
  },
  {
    id: "RX-003",
    name: "Ibuprofen 400mg",
    dosage: "As needed, max 3x daily",
    startDate: "Oct 18, 2024",
    endDate: "Oct 25, 2024",
    doctor: "Dr. Pratik Bhopi",
    status: "Completed",
    nextDose: 0,
    refillsLeft: 0,
  },
];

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
      <Clock size={14} className="text-blue-500" />
      <span className="font-mono text-sm font-bold text-slate-800">
        {String(hrs).padStart(2, "0")}:{String(mins).padStart(2, "0")}:
        {String(secs).padStart(2, "0")}
      </span>
    </div>
  );
}

export default function PrescriptionPage() {
  const [takenToday, setTakenToday] = useState<string[]>([]);

  const markTaken = (id: string) => {
    setTakenToday((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Prescriptions
          </h1>
          <p className="text-slate-500 mt-1 font-medium">
            Track your medications and next dose timers.
          </p>
        </div>

        {/* Two-Column Layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT COLUMN — Prescription List (~65%) */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-blue-50 p-3 rounded-xl">
                  <Pill className="text-blue-600" size={20} />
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
                        className={`p-3 rounded-xl shrink-0 ${rx.status === "Active" ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400"}`}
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
              <MedicationTrackerCalendar medications={PRESCRIPTIONS} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
