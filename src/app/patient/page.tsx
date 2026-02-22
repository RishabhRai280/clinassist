"use client";

import React, { useState } from "react";
import Image from "next/image";
import { usePatientData } from "@/hooks/usePatientData";
import { VitalCard } from "@/components/patient/VitalCard";
import { HealthScore } from "@/components/patient/HealthScore";
import { AIInsights } from "@/components/patient/AIInsights";
import {
  Calendar,
  ChevronRight,
  MessageSquare,
  ArrowUpRight,
  Clock,
  Star,
  CheckCircle2,
  Video,
  PhoneCall,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const healthData = [
  { name: "Mon", score: 82 },
  { name: "Tue", score: 85 },
  { name: "Wed", score: 84 },
  { name: "Thu", score: 88 },
  { name: "Fri", score: 91 },
  { name: "Sat", score: 94 },
  { name: "Sun", score: 93 },
];

export default function PatientDashboard() {
  const { patient, loading, error } = usePatientData();
  const [activeView, setActiveView] = useState<"today" | "history">("today");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isCalling, setIsCalling] = useState(false);

  const handleRequestCall = async () => {
    if (!patient) return;

    setIsCalling(true);
    setToastMsg("Connecting to your assistant...");

    try {
      const response = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // In a real app we'd use patient.phone, but for the hackathon we need a valid real number.
          // The backend SDK will use this to dial out.
          phoneNumber: patient.phone || "+1234567890",
          patientName: patient.name,
          patientId: patient.id
        })
      });

      const data = await response.json();
      if (data.success) {
        setToastMsg("Call requested successfully! Your phone will ring shortly.");
      } else {
        setToastMsg(`Failed to request call: ${data.error}`);
      }
    } catch (err) {
      setToastMsg("Network error when trying to request call.");
    } finally {
      setIsCalling(false);
      setTimeout(() => setToastMsg(null), 5000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4 text-emerald-600">
          <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="font-bold text-slate-600 animate-pulse">
            Loading health profile...
          </p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] p-6">
        <div className="bg-white p-8 rounded-3xl border border-red-100 shadow-sm max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            ⚠️
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Profile Error
          </h2>
          <p className="text-slate-500 mb-6">
            {error || "Could not find patient data."}
          </p>
          <Link
            href="/login"
            className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
          >
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-8 md:pt-12">
      {/* Toast notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-[100] bg-slate-900 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-pulse max-w-sm">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          {toastMsg}
        </div>
      )}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] left-[-10%] w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="space-y-8 max-w-7xl mx-auto relative z-10 pb-12">
        {/* 1. Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-5">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 transition-transform hover:scale-105">
              <Image
                src="/LOGO.png"
                alt="ClinAssist Logo"
                width={48}
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                Welcome back,{" "}
                <span className="text-emerald-700">
                  {patient.name.split(" ")[0]}
                </span>
                .
              </h1>
              <p className="text-slate-500 mt-1 font-medium text-lg">
                Your health dashboard is up to date.
              </p>
            </div>
          </div>
          <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
            <button
              onClick={() => setActiveView("today")}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeView === "today" ? "bg-emerald-700 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-slate-600"}`}
            >
              Today
            </button>
            <button
              onClick={() => setActiveView("history")}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeView === "history" ? "bg-emerald-700 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-slate-600"}`}
            >
              History
            </button>
          </div>
        </div>

        {/* Teleconsultation Alert (Mocking an active state) */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(patient.vitals || []).slice(0, 4).map((vital, idx) => (
            <VitalCard key={idx} vital={vital} />
          ))}
        </div>

        {/* 3. Main Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Health Score & AI */}
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <HealthScore score={patient.healthScore || 0} />
              <AIInsights insights={patient.insights || []} />
            </div>

            {/* Health Trends Graph */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                <div className="bg-emerald-50 p-2 rounded-xl">
                  <svg
                    className="w-5 h-5 text-emerald-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                </div>
                Health Trends
              </h2>
              <div className="h-72 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={healthData}
                    margin={{ top: 5, right: 20, bottom: 5, left: -20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f1f5f9"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                      cursor={{ stroke: "#f1f5f9", strokeWidth: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#059669"
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: "#059669",
                        strokeWidth: 2,
                        stroke: "#fff",
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Analytics Summary Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Lab Results Summary */}
              {patient.labResults && patient.labResults.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-3">
                    <div className="bg-amber-50 p-2 rounded-xl">
                      <svg
                        className="w-5 h-5 text-amber-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    </div>
                    Lab Results
                  </h2>
                  <div className="space-y-3">
                    {patient.labResults.map((lab, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {lab.name}
                          </p>
                          <p className="text-xs text-slate-500">{lab.value}</p>
                        </div>
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${lab.status === "Normal"
                            ? "bg-green-100 text-green-700"
                            : lab.status === "Borderline"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-red-100 text-red-700"
                            }`}
                        >
                          {lab.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vitals Breakdown */}
              {patient.vitals && patient.vitals.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-3">
                    <div className="bg-teal-50 p-2 rounded-xl">
                      <svg
                        className="w-5 h-5 text-teal-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </div>
                    Vitals Overview
                  </h2>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={patient.vitals.slice(0, 4).map((v) => ({
                          name: v.name
                            .replace("Blood ", "BP ")
                            .replace("Heart ", "HR ")
                            .replace("Oxygen ", "O₂ ")
                            .replace(" Level", ""),
                          value: parseFloat(v.value) || 0,
                          status: v.status,
                        }))}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#f1f5f9"
                        />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 10 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 10 }}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            border: "none",
                            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                          }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                          {patient.vitals.slice(0, 4).map((v, i) => (
                            <Cell
                              key={i}
                              fill={
                                v.status === "normal"
                                  ? "#059669"
                                  : v.status === "caution"
                                    ? "#d97706"
                                    : "#dc2626"
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-emerald-50/50 to-white p-8 rounded-3xl border border-emerald-100/50 shadow-sm shadow-slate-200/50 relative overflow-hidden group flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-500">
                <Star size={80} className="text-emerald-600" />
              </div>
              <div className="relative z-10 w-full">
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                  Ongoing Care Plan
                </h2>
                <p className="text-slate-500 font-medium mb-6">
                  {patient.lastVisitDate
                    ? `Following your last visit on ${new Date(patient.lastVisitDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`
                    : "Your care plan is up to date."}
                </p>

                <div className="flex flex-wrap gap-4">
                  {patient.carePlan?.medications &&
                    patient.carePlan.medications.length > 0 ? (
                    patient.carePlan.medications.map((med, idx) => (
                      <div
                        key={med.id || idx}
                        className="flex-1 min-w-[200px] p-4 bg-white rounded-2xl border border-emerald-100 shadow-sm"
                      >
                        <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{" "}
                          {med.category || "Medication"}
                        </div>
                        <p className="font-bold text-slate-800 text-sm mb-1">
                          {med.name} {med.dose}
                        </p>
                        <p className="text-xs text-slate-500 font-medium">
                          {med.instructions}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex-1 min-w-[200px] p-4 bg-white rounded-2xl border border-emerald-100 shadow-sm">
                      <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{" "}
                        Medication
                      </div>
                      <p className="font-bold text-slate-800 text-sm mb-1">
                        No active medications
                      </p>
                    </div>
                  )}
                  <div className="flex-1 min-w-[200px] p-4 bg-white rounded-2xl border border-teal-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-teal-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />{" "}
                        Activity Rest
                      </div>
                      <p className="font-bold text-slate-800 text-sm mb-1">
                        Resting State Hub
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      Status: Stable • Goal: 48h
                    </p>
                  </div>
                </div>

                <Link
                  href="/patient/care-plan"
                  className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-slate-100 rounded-xl hover:bg-slate-200 text-slate-700 font-bold group/link transition-colors"
                >
                  View Full Care Plan
                  <ChevronRight
                    size={18}
                    className="group-hover/link:translate-x-1 transition-transform"
                  />
                </Link>
              </div>
              <div className="hidden md:flex relative z-10 w-48 h-48 items-center justify-center shrink-0">
                <img
                  src="/hospital-dashboard-illustration.svg"
                  alt="Health tracking"
                  className="w-full h-full object-contain drop-shadow-xl animate-[bounce_5s_ease-in-out_infinite]"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Appointments & Activity */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800">Next Visit</h2>
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <Calendar className="text-emerald-600 w-5 h-5" />
                </div>
              </div>

              {(() => {
                const nextAppt = patient.appointments?.[0];
                if (!nextAppt) {
                  return (
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 mb-6 flex flex-col items-center justify-center text-center space-y-3">
                      <img
                        src="/waiting.svg"
                        alt="Waiting"
                        className="w-20 h-20 opacity-80"
                      />
                      <p className="text-sm text-slate-500 font-medium">
                        No upcoming appointments
                      </p>
                    </div>
                  );
                }
                const dateParts = nextAppt.date.split(" ");
                const dayNum =
                  dateParts.length >= 2 ? dateParts[1]?.replace(",", "") : "--";
                const monthStr = dateParts[0] || "--";
                return (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
                    <div className="flex gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center font-black text-emerald-700 flex-col leading-none">
                        <span className="text-lg">{dayNum}</span>
                        <span className="text-[10px] uppercase font-bold text-emerald-600">
                          {monthStr}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">
                          {nextAppt.doctor}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          {nextAppt.reason}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold px-1">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Clock size={14} />
                        {nextAppt.time}
                      </div>
                      <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                        {nextAppt.type}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <Link
                href="/patient/appointments"
                className="w-full py-3 px-4 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 group shadow-md shadow-emerald-600/20 active:scale-[0.98]"
              >
                Manage Schedule
                <ArrowUpRight
                  size={16}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </Link>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-3xl text-white shadow-xl shadow-slate-200 relative overflow-hidden group">
              <div className="absolute top-[-20%] right-[-20%] w-[200px] h-[200px] bg-emerald-500/20 rounded-full blur-[60px] pointer-events-none" />
              <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.05]" />

              <div className="relative z-10">
                <div className="bg-white/10 w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <MessageSquare className="text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">Need Assistance?</h3>
                <p className="text-emerald-100/70 text-sm mb-6 leading-relaxed font-medium">
                  Have questions about your care plan or medications? Reach out
                  to your health coordinator.
                </p>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleRequestCall}
                    disabled={isCalling}
                    className="w-full py-3 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-600 transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isCalling ? <Loader2 size={18} className="animate-spin" /> : <PhoneCall size={18} />}
                    {isCalling ? "Connecting..." : "Request Voice Assistant"}
                  </button>

                  <button
                    onClick={() => {
                      setToastMsg(
                        "Secure chat feature coming soon. Your messages will be end-to-end encrypted.",
                      );
                      setTimeout(() => setToastMsg(null), 4000);
                    }}
                    className="w-full py-3 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-bold hover:bg-white/20 transition-colors shadow-sm"
                  >
                    Start Secure Chat
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
