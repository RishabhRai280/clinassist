"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useDoctorData } from "@/hooks/useDoctorData";
import { DoctorStatCard } from "@/components/doctor/DoctorStatCard";
import { TriageAlertPanel } from "@/components/doctor/TriageAlertPanel";
import { UpcomingVisitCard } from "@/components/doctor/UpcomingVisitCard";
import {
  Calendar,
  Search,
  Filter,
  Plus,
  Bell,
  Settings,
  ChevronRight,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const consultData = [
  { name: '9AM', patients: 3 },
  { name: '10AM', patients: 5 },
  { name: '11AM', patients: 2 },
  { name: '12PM', patients: 4 },
  { name: '1PM', patients: 1 },
  { name: '2PM', patients: 6 },
  { name: '3PM', patients: 3 },
];

export default function DoctorDashboard() {
  const doctor = useDoctorData();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [scheduleFilter, setScheduleFilter] = useState<string | null>(null);

  const MOCK_NOTIFICATIONS = [
    {
      id: 1,
      text: "Triage alert: Ranjeet Choudhary — Chest Pain",
      time: "2 min ago",
      urgent: true,
    },
    {
      id: 2,
      text: "Lab results ready for Sakshi Deshmukh",
      time: "15 min ago",
      urgent: false,
    },
    {
      id: 3,
      text: "New appointment request from Rishabh Rai",
      time: "1 hour ago",
      urgent: false,
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen relative">
      {/* Ambient background decoration */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        {/* 1. Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-slate-200/60 transition-transform hover:scale-105">
              <Image
                src="/LOGO.png"
                alt="ClinAssist Logo"
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                Good morning,{" "}
                <span className="text-emerald-700">{doctor.name}</span>
              </h1>
              <p className="text-slate-500 mt-1 font-medium">
                You have{" "}
                <strong className="text-emerald-700">
                  {doctor.upcoming.length} patients
                </strong>{" "}
                scheduled for today.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-4 top-3 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search patients or records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim())
                    router.push("/doctor/directory");
                }}
                className="pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none w-64 shadow-sm transition-all"
              />
            </div>
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-colors relative shadow-sm"
              >
                <Bell size={20} />
                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-14 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl z-50">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">Notifications</h3>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
                    {MOCK_NOTIFICATIONS.map((n) => (
                      <div
                        key={n.id}
                        className="p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <p
                          className={`text-sm font-medium ${n.urgent ? "text-red-700" : "text-slate-700"}`}
                        >
                          {n.text}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DoctorStatCard
            label="Active Patients"
            value={doctor.stats.activePatients}
            icon="users"
            trend="+4.2%"
          />
          <DoctorStatCard
            label="Consultations"
            value={doctor.stats.consultationsToday}
            icon="consult"
            trend="On Track"
          />
          <DoctorStatCard
            label="Pending Triage"
            value={doctor.stats.appointmentsPending}
            icon="pending"
          />
          <DoctorStatCard
            label="Avg. Triage Time"
            value={doctor.stats.avgTriageTime}
            icon="time"
            trend="-15%"
          />
        </div>

        {/* 3. Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Analytics & Schedule */}
          <div className="lg:col-span-8 space-y-8">
            {/* Analytics Section */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                <div className="bg-emerald-50 p-2 rounded-xl">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                Consultation Volume
              </h2>
              <div className="h-72 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consultData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="patients" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Schedule Section */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-xl">
                    <Calendar className="text-emerald-600 w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    Today's Schedule
                  </h2>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <button
                      onClick={() => setShowFilterMenu(!showFilterMenu)}
                      className={`p-2 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors ${scheduleFilter ? "ring-2 ring-emerald-500 bg-emerald-50" : ""}`}
                    >
                      <Filter size={18} className="text-slate-400" />
                    </button>
                    {showFilterMenu && (
                      <div className="absolute right-0 top-12 w-48 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                        <button
                          onClick={() => {
                            setScheduleFilter(null);
                            setShowFilterMenu(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl"
                        >
                          Show All
                        </button>
                        <button
                          onClick={() => {
                            setScheduleFilter("High");
                            setShowFilterMenu(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          Emergency Only
                        </button>
                        <button
                          onClick={() => {
                            setScheduleFilter("Telehealth");
                            setShowFilterMenu(false);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-teal-600 hover:bg-teal-50 rounded-b-xl"
                        >
                          Telehealth Only
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => router.push("/doctor/appointments")}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20 active:scale-[0.98]"
                  >
                    Full Schedule
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {doctor.upcoming.filter((app) => {
                  if (!scheduleFilter) return true;
                  if (scheduleFilter === "High") return app.priority === "High";
                  if (scheduleFilter === "Telehealth") return app.room === "Telehealth";
                  return true;
                }).length === 0 && (
                    <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <img src="/complete.svg" alt="All clear" className="w-32 h-32 opacity-80 mb-4" />
                      <p className="text-slate-500 font-medium">No appointments match the current filter.</p>
                    </div>
                  )}

                {doctor.upcoming
                  .filter((app) => {
                    if (!scheduleFilter) return true;
                    if (scheduleFilter === "High")
                      return app.priority === "High";
                    if (scheduleFilter === "Telehealth")
                      return app.room === "Telehealth";
                    return true;
                  })
                  .map((app) => (
                    <UpcomingVisitCard key={app.id} appointment={app} />
                  ))}

                <button
                  onClick={() => router.push("/doctor/appointments")}
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-emerald-300 hover:text-emerald-600 hover:bg-emerald-50/50 transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3 group-hover:bg-emerald-100 transition-colors">
                    <Plus size={24} />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-widest">
                    Add Emergency
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Triage & Quick Links */}
          <div className="lg:col-span-4 h-full space-y-8">
            <TriageAlertPanel alerts={doctor.alerts} />

            {/* Quick Directory Snippet */}
            <div className="bg-gradient-to-br from-emerald-900 to-slate-900 p-8 rounded-3xl text-white shadow-xl shadow-slate-200 flex flex-col items-center text-center gap-6 group relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.05]" />
              <div className="absolute top-[-10%] right-[-10%] w-[200px] h-[200px] bg-emerald-500/20 rounded-full blur-[60px] pointer-events-none" />

              <div className="relative z-10 w-32 h-32 flex items-center justify-center mt-2">
                <motion.img
                  src="/doctor.svg"
                  alt="Doctor directory"
                  className="w-full h-full object-contain drop-shadow-2xl"
                  animate={{ y: [-5, 5, -5] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>

              <div className="space-y-3 relative z-10 max-w-sm">
                <h2 className="text-xl font-bold tracking-tight">
                  Patient Directory
                </h2>
                <p className="text-emerald-100/70 text-sm font-medium mb-4 line-clamp-3 w-64 mx-auto">
                  Access histories, past labs, and AI health trends.
                </p>
                <Link
                  href="/doctor/directory"
                  className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-white font-bold group/link transition-all"
                >
                  Browse Directory
                  <ChevronRight
                    size={18}
                    className="group-hover/link:translate-x-1 transition-transform"
                  />
                </Link>
              </div>
            </div>

            {/* Need Assistance Snippet using hold.svg */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group">
              <div>
                <h3 className="text-slate-800 font-bold mb-1">Clinic Support</h3>
                <p className="text-xs text-slate-500 font-medium">Reach admins instantly</p>
                <button className="mt-3 text-sm font-bold text-emerald-600 hover:text-emerald-700">Contact &rarr;</button>
              </div>
              <img src="/hold.svg" alt="Support" className="w-16 h-16 opacity-90 group-hover:scale-105 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
