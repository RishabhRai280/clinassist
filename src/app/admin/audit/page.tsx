"use client";

import React, { useState, useMemo } from "react";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import type { AuditCategory, AuditSeverity } from "@/lib/audit";
import {
  Loader2,
  Download,
  Filter,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  RefreshCw,
  Search,
} from "lucide-react";

const SEVERITY_CONFIG: Record<
  AuditSeverity,
  { label: string; cls: string; icon: typeof Info }
> = {
  info: { label: "Info", cls: "bg-blue-100 text-blue-700", icon: Info },
  success: {
    label: "Success",
    cls: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
  warning: {
    label: "Warning",
    cls: "bg-amber-100 text-amber-700",
    icon: AlertTriangle,
  },
  critical: { label: "Critical", cls: "bg-red-100 text-red-700", icon: Shield },
};

const CATEGORY_OPTIONS: { value: AuditCategory | ""; label: string }[] = [
  { value: "", label: "All Categories" },
  { value: "auth", label: "Authentication" },
  { value: "patient_record", label: "Patient Records" },
  { value: "consultation", label: "Consultation" },
  { value: "emr_sync", label: "EMR Sync" },
  { value: "telehealth", label: "Telehealth" },
  { value: "document", label: "Documents" },
  { value: "admin", label: "Admin Actions" },
  { value: "system", label: "System" },
];

const SEVERITY_OPTIONS: { value: AuditSeverity | ""; label: string }[] = [
  { value: "", label: "All Severities" },
  { value: "info", label: "Info" },
  { value: "success", label: "Success" },
  { value: "warning", label: "Warning" },
  { value: "critical", label: "Critical" },
];

export default function AdminAudit() {
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory | "">("");
  const [severityFilter, setSeverityFilter] = useState<AuditSeverity | "">("");
  const [searchQuery, setSearchQuery] = useState("");

  const { logs, loading, error } = useAuditLogs({
    category: categoryFilter || undefined,
    severity: severityFilter || undefined,
    maxResults: 200,
  });

  // Client-side search filtering on top of Firestore filters
  const filteredLogs = useMemo(() => {
    if (!searchQuery) return logs;
    const q = searchQuery.toLowerCase();
    return logs.filter(
      (log) =>
        log.event.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        (log.details && log.details.toLowerCase().includes(q)),
    );
  }, [logs, searchQuery]);

  const formatTimestamp = (ts: any): string => {
    if (!ts) return "—";
    // Firestore Timestamp
    if (ts.toDate) {
      return ts.toDate().toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    }
    return String(ts);
  };

  const handleExportCSV = () => {
    const headers = [
      "Timestamp",
      "User",
      "Role",
      "Event",
      "Details",
      "Category",
      "Severity",
    ];
    const rows = filteredLogs.map((log) => [
      formatTimestamp(log.timestamp),
      log.userName,
      log.userRole,
      log.event,
      log.details || "",
      log.category,
      log.severity,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cavista_audit_logs_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Stats summary
  const stats = useMemo(() => {
    const total = logs.length;
    const warnings = logs.filter(
      (l) => l.severity === "warning" || l.severity === "critical",
    ).length;
    const authEvents = logs.filter((l) => l.category === "auth").length;
    const today = new Date().toDateString();
    const todayCount = logs.filter((l) => {
      if (!l.timestamp?.toDate) return false;
      return l.timestamp.toDate().toDateString() === today;
    }).length;
    return { total, warnings, authEvents, todayCount };
  }, [logs]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Compliance & Audit <span className="text-indigo-600">Logs</span>
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Real-time audit trail from Firestore &bull; HIPAA-compliant event
              tracking
            </p>
          </div>
          <button
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
          >
            <Download size={18} />
            Export CSV ({filteredLogs.length})
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Total Logs
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {stats.total}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Today
            </p>
            <p className="text-2xl font-black text-blue-600 mt-1">
              {stats.todayCount}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Auth Events
            </p>
            <p className="text-2xl font-black text-indigo-600 mt-1">
              {stats.authEvents}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">
              Warnings
            </p>
            <p className="text-2xl font-black text-amber-600 mt-1">
              {stats.warnings}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-3.5 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search events, users, details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-white"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as any)}
            className="px-4 py-3 border border-slate-200 rounded-2xl text-sm bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-medium"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as any)}
            className="px-4 py-3 border border-slate-200 rounded-2xl text-sm bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-medium"
          >
            {SEVERITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-slate-500 font-medium">
              Loading audit logs...
            </span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm font-medium">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredLogs.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center">
            <Shield size={48} className="text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-700 mb-2">
              No Audit Logs Found
            </h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto">
              {categoryFilter || severityFilter || searchQuery
                ? "No logs match the current filters. Try adjusting your search."
                : "Audit events will appear here as users interact with the system. Log in, view records, or start a consultation to generate entries."}
            </p>
          </div>
        )}

        {/* Logs Table */}
        {!loading && filteredLogs.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Timestamp
                    </th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      User
                    </th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Event
                    </th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Details
                    </th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Category
                    </th>
                    <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Severity
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-50">
                  {filteredLogs.map((log) => {
                    const sev =
                      SEVERITY_CONFIG[log.severity] || SEVERITY_CONFIG.info;
                    const SevIcon = sev.icon;
                    return (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="p-4 text-xs text-slate-500 font-mono">
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} className="text-slate-400" />
                            {formatTimestamp(log.timestamp)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800 text-sm">
                            {log.userName}
                          </div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                            {log.userRole}
                          </div>
                        </td>
                        <td className="p-4 font-medium text-slate-700">
                          {log.event}
                        </td>
                        <td className="p-4 text-xs text-slate-500 max-w-[200px] truncate">
                          {log.details || "—"}
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider bg-slate-100 text-slate-600">
                            {log.category.replace("_", " ")}
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 w-fit ${sev.cls}`}
                          >
                            <SevIcon size={10} />
                            {sev.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
