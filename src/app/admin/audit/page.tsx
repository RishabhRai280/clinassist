"use client";

import React from "react";

export default function AdminAudit() {
  const LOGS = [
    {
      id: "LOG-001",
      time: "2025-06-20 14:32:01",
      user: "Dr. Sakshi Deshmukh",
      event: "Accessed Patient Record (ID: 101)",
      ip: "192.168.1.45",
    },
    {
      id: "LOG-002",
      time: "2025-06-20 14:15:22",
      user: "System (Gemini AI)",
      event: "Generated Treatment Plan (ID: T-001)",
      ip: "API_GATEWAY",
    },
    {
      id: "LOG-003",
      time: "2025-06-20 13:58:10",
      user: "Admin User",
      event: "Approved Doctor Registration (DR-002)",
      ip: "10.0.0.12",
    },
    {
      id: "LOG-004",
      time: "2025-06-20 09:12:44",
      user: "Sakshi Deshmukh",
      event: "Downloaded Lab Report",
      ip: "192.168.1.102",
    },
    {
      id: "LOG-005",
      time: "2025-06-20 09:05:11",
      user: "System (Web Speech API)",
      event: "Processed Audio Stream (Session: 501)",
      ip: "API_GATEWAY",
    },
  ];

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Timestamp",
      "User/System",
      "Event Details",
      "IP / Source",
      "Status",
    ];
    const rows = LOGS.map((log) => [
      log.id,
      log.time,
      log.user,
      log.event,
      log.ip,
      "Success",
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cavista_audit_logs_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">
          Compliance & Audit Logs
        </h1>
        <button
          onClick={handleExportCSV}
          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-md font-medium text-sm border"
        >
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-slate-50 border-b">
              <th className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Timestamp
              </th>
              <th className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                User/System
              </th>
              <th className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Event Details
              </th>
              <th className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                IP / Source
              </th>
              <th className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-200">
            {LOGS.map((log) => (
              <tr
                key={log.id}
                className="hover:bg-slate-50 font-mono text-slate-600"
              >
                <td className="p-3">{log.time}</td>
                <td className="p-3 font-medium text-slate-800">{log.user}</td>
                <td className="p-3">{log.event}</td>
                <td className="p-3 text-xs text-slate-500">{log.ip}</td>
                <td className="p-3">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                    Success
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
