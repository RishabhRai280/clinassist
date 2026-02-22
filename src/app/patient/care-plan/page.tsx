"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertCircle,
  Info,
  Calendar,
  ArrowRight,
  Star,
  CheckCircle2,
  Droplets,
  Utensils,
  Wind,
  Moon,
  Clock,
} from "lucide-react";
import { usePatientData } from "@/hooks/usePatientData";
import Link from "next/link";

export default function PatientCarePlan() {
  const { patient, loading, error } = usePatientData();
  const [wellnessTasks, setWellnessTasks] = useState([
    { id: 1, label: "Stay Hydrated (2-3L)", icon: <Droplets size={18} />, completed: false },
    { id: 2, label: "Balanced Low-Sodium Meals", icon: <Utensils size={18} />, completed: true },
    { id: 3, label: "Deep Breathing Exercises", icon: <Wind size={18} />, completed: false },
    { id: 4, label: "Rest & Recovery (8h Sleep)", icon: <Moon size={18} />, completed: false },
  ]);

  const toggleTask = (id: number) => {
    setWellnessTasks(prev => prev.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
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

            {/* Wellness Checklist */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Daily Wellness Checklist</h2>
                  <p className="text-sm text-slate-500 font-medium">Daily habits to accelerate your recovery</p>
                </div>
                <div className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-3 py-1 rounded-full uppercase">
                  {wellnessTasks.filter(t => t.completed).length}/{wellnessTasks.length} Completed
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wellnessTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${task.completed
                      ? "bg-emerald-50 border-emerald-100 shadow-inner"
                      : "bg-slate-50 border-slate-100 hover:border-emerald-200 hover:bg-white hover:shadow-md"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${task.completed ? "bg-emerald-500 text-white" : "bg-white text-slate-400 border border-slate-100"}`}>
                        {task.icon}
                      </div>
                      <span className={`text-sm font-bold tracking-tight ${task.completed ? "text-emerald-900 line-through opacity-60" : "text-slate-700"}`}>
                        {task.label}
                      </span>
                    </div>
                    {task.completed && <CheckCircle2 size={18} className="text-emerald-500" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Health Tips & Recommendations */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 px-1">Smart Health Recommendations</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100/50 hover:shadow-lg transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-blue-600 text-white p-2 rounded-xl">
                      <Wind size={20} />
                    </div>
                    <h3 className="font-bold text-blue-900">Breathing Tech</h3>
                  </div>
                  <p className="text-sm text-blue-800/70 font-medium leading-relaxed">
                    Practice the 4-7-8 breathing technique twice daily to reduce heart rate and anxiety levels.
                  </p>
                </div>

                <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100/50 hover:shadow-lg transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-emerald-600 text-white p-2 rounded-xl">
                      <Clock size={20} />
                    </div>
                    <h3 className="font-bold text-emerald-900">Activity Window</h3>
                  </div>
                  <p className="text-sm text-emerald-800/70 font-medium leading-relaxed">
                    Light walking for 10 mins after meals is recommended. Avoid strenuous exercise before 6 PM.
                  </p>
                </div>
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
