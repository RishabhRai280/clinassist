"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Users,
  Activity,
  Settings,
  Shield,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileBarChart,
  Info,
  Loader2,
} from "lucide-react";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import type { AuditSeverity } from "@/lib/audit";

const SEVERITY_ICONS: Record<AuditSeverity, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  critical: Shield,
};
const SEVERITY_COLORS: Record<AuditSeverity, string> = {
  info: "bg-blue-50 text-blue-600",
  success: "bg-green-50 text-green-600",
  warning: "bg-amber-50 text-amber-600",
  critical: "bg-red-50 text-red-600",
};

export default function AdminDashboard() {
  const { logs: recentLogs, loading: logsLoading } = useAuditLogs({
    maxResults: 5,
  });

  const STATS = [
    {
      label: "Total Users",
      value: 4,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
      trend: "+1 this week",
    },
    {
      label: "Active Doctors",
      value: 3,
      icon: Shield,
      color: "bg-indigo-100 text-indigo-600",
      trend: "1 pending",
    },
    {
      label: "Active Patients",
      value: 1,
      icon: Activity,
      color: "bg-green-100 text-green-600",
      trend: "All verified",
    },
    {
      label: "Audit Events",
      value: recentLogs.length,
      icon: AlertTriangle,
      color: "bg-amber-100 text-amber-600",
      trend: "Real-time",
    },
  ];

  const INTEGRATIONS = [
    { name: "Web Speech API", status: "Connected", ok: true },
    { name: "Gemini AI (Flash)", status: "Connected", ok: true },
    { name: "ICD-10 Engine", status: "Connected", ok: true },
    { name: "FHIR / EMR Bridge", status: "Available", ok: true },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-slate-100">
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
              Admin <span className="text-indigo-600">Dashboard</span>
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              System overview and quick actions for ClinAssist administration.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <stat.icon size={20} />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {stat.trend}
                </span>
              </div>
              <p className="text-3xl font-black text-slate-900">{stat.value}</p>
              <p className="text-sm font-medium text-slate-500 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Recent Audit Logs */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-slate-100 p-2 rounded-xl">
                  <FileBarChart className="text-slate-600 w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  Recent Audit Logs
                </h2>
              </div>
              <Link
                href="/admin/audit"
                className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-700 group"
              >
                View All
                <ChevronRight
                  size={16}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
            </div>
            <div className="divide-y divide-slate-50">
              {logsLoading ? (
                <div className="p-8 flex items-center justify-center">
                  <Loader2 size={20} className="text-blue-500 animate-spin" />
                  <span className="ml-2 text-slate-500 text-sm">
                    Loading audit trail...
                  </span>
                </div>
              ) : recentLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  No audit events yet. Events appear as users interact with the
                  system.
                </div>
              ) : (
                recentLogs.map((log) => {
                  const SevIcon = SEVERITY_ICONS[log.severity] || Info;
                  const sevColor =
                    SEVERITY_COLORS[log.severity] || "bg-blue-50 text-blue-600";
                  const ts = log.timestamp?.toDate
                    ? log.timestamp
                      .toDate()
                      .toLocaleString("en-US", {
                        month: "short",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })
                    : "—";
                  return (
                    <div
                      key={log.id}
                      className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${sevColor}`}
                        >
                          <SevIcon size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {log.event}
                          </p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">
                            {log.userName} &bull; {log.userRole}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                        <Clock size={14} />
                        {ts}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-8">
            {/* Integration Status */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800">
                  Integrations
                </h2>
                <Link
                  href="/admin/settings"
                  className="text-sm font-bold text-blue-600 hover:text-blue-700"
                >
                  Configure
                </Link>
              </div>
              <div className="space-y-4">
                {INTEGRATIONS.map((int, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50"
                  >
                    <span className="text-sm font-bold text-slate-800">
                      {int.name}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${int.ok ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}
                    >
                      {int.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl shadow-slate-200">
              <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  href="/admin/users"
                  className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Users size={18} className="text-blue-400" />
                    <span className="text-sm font-bold">Manage Users</span>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-slate-500 group-hover:text-white transition-colors"
                  />
                </Link>
                <Link
                  href="/admin/audit"
                  className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <FileBarChart size={18} className="text-green-400" />
                    <span className="text-sm font-bold">View Reports</span>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-slate-500 group-hover:text-white transition-colors"
                  />
                </Link>
                <Link
                  href="/admin/settings"
                  className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Settings size={18} className="text-amber-400" />
                    <span className="text-sm font-bold">System Settings</span>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-slate-500 group-hover:text-white transition-colors"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
