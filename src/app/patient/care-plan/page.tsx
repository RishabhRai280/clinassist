"use client";

import React, { useState } from "react";
import {
  Pill,
  Activity,
  CheckCircle2,
  AlertCircle,
  Info,
  Calendar,
  ArrowRight,
  Star,
} from "lucide-react";
import { usePatientData } from "@/hooks/usePatientData";
import Link from "next/link";

export default function PatientCarePlan() {
  const { patient, loading, error } = usePatientData();
  const [checkedMeds, setCheckedMeds] = useState<number[]>([]);

  const toggleMed = (id: number) => {
    setCheckedMeds((prev) =>
      prev.includes(id) ? prev.filter((mid) => mid !== id) : [...prev, id],
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4 text-teal-600">
          <div className="w-12 h-12 border-4 border-teal-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="font-bold text-slate-600 animate-pulse">
            Loading care plan...
          </p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 text-center text-slate-500">
        <p>Failed to load care plan. Please try again later.</p>
      </div>
    );
  }

  const carePlan = patient.carePlan;
  // Deduplicate medications by id (and fallback by name+dose) to avoid rendering duplicates
  const rawMedications = carePlan?.medications || [];
  const medications = rawMedications.filter(
    (med, idx, arr) =>
      arr.findIndex(
        (m) => m.id === med.id || (m.name === med.name && m.dose === med.dose),
      ) === idx,
  );
  const recoveryProgress = carePlan?.recoveryProgress || [];
  const actionSteps = carePlan?.actionSteps || [];
  const emergencyNote =
    carePlan?.emergencyNote ||
    "If your fever exceeds 101°F, please contact our emergency triage line immediately.";

  // Static Tailwind class map — dynamic interpolation (e.g. `text-${color}-600`) is not JIT-safe
  const colorTextMap: Record<string, string> = {
    blue: "text-teal-600",
    green: "text-green-600",
    amber: "text-amber-600",
    red: "text-red-600",
    indigo: "text-emerald-600",
    emerald: "text-emerald-600",
    purple: "text-teal-600",
  };
  const colorBgMap: Record<string, string> = {
    blue: "bg-teal-500",
    green: "bg-green-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
    indigo: "bg-emerald-500",
    emerald: "bg-emerald-500",
    purple: "bg-teal-500",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-teal-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                Active Plan
              </span>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                Plan ID: {carePlan?.planId || "N/A"}
              </span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Personalized Care Plan
            </h1>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
            <div className="bg-green-100 p-2 rounded-xl">
              <Calendar className="text-green-600 w-5 h-5" />
            </div>
            <div className="pr-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Last Update
              </p>
              <p className="text-sm font-bold text-slate-800">
                {carePlan?.lastUpdate
                  ? new Date(carePlan.lastUpdate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Summary & Medications */}
          <div className="lg:col-span-2 space-y-8">
            {/* AI Summary Card */}
            <div className="bg-gradient-to-br from-teal-600 to-emerald-700 p-8 rounded-3xl text-white shadow-xl shadow-teal-100 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                <Activity size={120} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="text-amber-400 fill-amber-400 w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-widest opacity-80">
                    Physician&apos;s Summary
                  </span>
                </div>
                <h2 className="text-2xl font-bold mb-4 tracking-tight">
                  Recovery Forecast
                </h2>
                <p className="text-teal-50 leading-relaxed font-medium">
                  {carePlan?.physicianSummary ||
                    "No physician summary available yet. Your care plan will be updated after your next visit."}
                </p>
              </div>
            </div>

            {/* Medications Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-bold text-slate-800">
                  Prescription Tracking
                </h2>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Click to log dosage
                </span>
              </div>
              <div className="grid gap-4">
                {medications.map((med) => (
                  <div
                    key={med.id}
                    onClick={() => toggleMed(med.id)}
                    className={`p-6 rounded-2xl border transition-all cursor-pointer group ${
                      checkedMeds.includes(med.id)
                        ? "bg-green-50 border-green-200 shadow-inner"
                        : "bg-white border-slate-100 shadow-sm hover:border-teal-200 hover:shadow-md"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex gap-4">
                        <div
                          className={`p-3 rounded-xl transition-colors ${
                            checkedMeds.includes(med.id)
                              ? "bg-green-100 text-green-600"
                              : "bg-teal-50 text-teal-600 group-hover:bg-teal-100"
                          }`}
                        >
                          <Pill size={24} />
                        </div>
                        <div>
                          <h3
                            className={`font-bold transition-all ${checkedMeds.includes(med.id) ? "text-green-800 line-through" : "text-slate-900"}`}
                          >
                            {med.name} {med.dose}
                          </h3>
                          <p className="text-xs text-slate-500 font-medium mt-1">
                            {med.category} • {med.frequency}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                            checkedMeds.includes(med.id)
                              ? "bg-green-500 border-green-500"
                              : "border-slate-200 group-hover:border-teal-500"
                          }`}
                        >
                          {checkedMeds.includes(med.id) && (
                            <CheckCircle2 className="text-white w-5 h-5" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {medications.length === 0 && (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-slate-500 font-medium">
                    No active medications in your care plan.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Steps & Monitoring */}
          <div className="space-y-8">
            {/* Daily Progress */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-6">
                Recovery Progress
              </h3>
              <div className="space-y-6">
                {recoveryProgress.map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                      <span>{item.label}</span>
                      <span
                        className={`${colorTextMap[item.color] || "text-teal-600"}`}
                      >
                        {item.value}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colorBgMap[item.color] || "bg-teal-500"} rounded-full`}
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
                {recoveryProgress.length === 0 && (
                  <p className="text-sm text-slate-500 text-center">
                    No recovery data available.
                  </p>
                )}
              </div>
            </div>

            {/* Instructions Section */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-amber-100 p-2 rounded-xl">
                  <AlertCircle className="text-amber-600 w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 tracking-tight">
                  Action Steps
                </h3>
              </div>
              <div className="space-y-4">
                {actionSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-3 group cursor-default">
                    <ArrowRight
                      size={16}
                      className="text-teal-500 mt-0.5 group-hover:translate-x-1 transition-transform"
                    />
                    <p className="text-sm font-medium text-slate-600">{step}</p>
                  </div>
                ))}
                {actionSteps.length === 0 && (
                  <p className="text-sm text-slate-500 text-center">
                    No action steps defined yet.
                  </p>
                )}
              </div>
              <div className="mt-8 pt-6 border-t border-slate-50">
                <div className="flex gap-4 p-4 bg-slate-50 rounded-2xl">
                  <Info className="text-slate-400 w-5 h-5 flex-shrink-0" />
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    Note: {emergencyNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
