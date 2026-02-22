"use client";

import React, { useState, useMemo } from "react";
import {
  Pill,
  Users,
  TrendingUp,
  Mail,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  Clock,
  Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Mock data for doctor's prescription tracker
const MOCK_PATIENT_PRESCRIPTIONS = [
  {
    id: "1",
    patientName: "Ranjeet Choudhary",
    patientId: "P-001",
    medication: "Amoxicillin 250mg",
    dosage: "1 tablet, 3x daily",
    courseDuration: "Jun 20, 2025 → Jul 30, 2025",
    status: "Active" as const,
    adherence: 85,
    dosesTaken: 26,
    totalDoses: 30,
    followUpResponse: "Not Yet Sent" as const,
    doses: [
      { date: "Jun 20", taken: 3, total: 3 },
      { date: "Jun 21", taken: 3, total: 3 },
      { date: "Jun 22", taken: 2, total: 3 },
      { date: "Jun 23", taken: 3, total: 3 },
      { date: "Jun 24", taken: 2, total: 3 },
      { date: "Jun 25", taken: 3, total: 3 },
      { date: "Jun 26", taken: 3, total: 3 },
      { date: "Jun 27", taken: 2, total: 3 },
      { date: "Jun 28", taken: 3, total: 3 },
      { date: "Jun 29", taken: 2, total: 3 },
    ],
  },
  {
    id: "2",
    patientName: "Ranjeet Choudhary",
    patientId: "P-001",
    medication: "Lisinopril 10mg",
    dosage: "1 tablet, daily",
    courseDuration: "May 15, 2025 → Ongoing",
    status: "Active" as const,
    adherence: 92,
    dosesTaken: 68,
    totalDoses: 74,
    followUpResponse: "Not Yet Sent" as const,
    doses: [],
  },
  {
    id: "3",
    patientName: "Sakshi Deshmukh",
    patientId: "P-002",
    medication: "Metformin 500mg",
    dosage: "1 tablet, 2x daily",
    courseDuration: "May 01, 2025 → Jun 15, 2025",
    status: "Completed" as const,
    adherence: 96,
    dosesTaken: 86,
    totalDoses: 90,
    followUpResponse: "Feeling Better" as const,
    doses: [],
  },
  {
    id: "4",
    patientName: "Rishabh Rai",
    patientId: "P-003",
    medication: "Azithromycin 500mg",
    dosage: "1 tablet, daily",
    courseDuration: "Jun 10, 2025 → Jun 15, 2025",
    status: "Completed" as const,
    adherence: 67,
    dosesTaken: 4,
    totalDoses: 6,
    followUpResponse: "Needs Revisit" as const,
    doses: [],
  },
  {
    id: "5",
    patientName: "Priya Sharma",
    patientId: "P-004",
    medication: "Omeprazole 20mg",
    dosage: "1 capsule, daily",
    courseDuration: "Jun 01, 2025 → Jun 28, 2025",
    status: "Completed" as const,
    adherence: 89,
    dosesTaken: 25,
    totalDoses: 28,
    followUpResponse: "Pending" as const,
    doses: [],
  },
  {
    id: "6",
    patientName: "Amit Verma",
    patientId: "P-005",
    medication: "Ciprofloxacin 250mg",
    dosage: "1 tablet, 2x daily",
    courseDuration: "Jun 18, 2025 → Jun 28, 2025",
    status: "Active" as const,
    adherence: 75,
    dosesTaken: 12,
    totalDoses: 16,
    followUpResponse: "Not Yet Sent" as const,
    doses: [],
  },
];

type FilterStatus = "All" | "Active" | "Completed";

export default function DoctorPrescriptionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [historyModal, setHistoryModal] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"prescriptions" | "followups">(
    "prescriptions",
  );

  const filteredData = useMemo(() => {
    return MOCK_PATIENT_PRESCRIPTIONS.filter((p) => {
      const matchesSearch =
        p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.medication.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterStatus === "All" || p.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, filterStatus]);

  const followUpData = useMemo(() => {
    return MOCK_PATIENT_PRESCRIPTIONS.filter(
      (p) =>
        p.status === "Completed" &&
        (p.followUpResponse as string) !== "Not Yet Sent",
    );
  }, []);

  // Stats
  const stats = useMemo(() => {
    const active = MOCK_PATIENT_PRESCRIPTIONS.filter(
      (p) => p.status === "Active",
    ).length;
    const patients = new Set(
      MOCK_PATIENT_PRESCRIPTIONS.filter((p) => p.status === "Active").map(
        (p) => p.patientId,
      ),
    ).size;
    const avgAdherence = Math.round(
      MOCK_PATIENT_PRESCRIPTIONS.reduce((acc, p) => acc + p.adherence, 0) /
        MOCK_PATIENT_PRESCRIPTIONS.length,
    );
    const pendingFollowups = MOCK_PATIENT_PRESCRIPTIONS.filter(
      (p) => p.followUpResponse === "Pending",
    ).length;
    return { active, patients, avgAdherence, pendingFollowups };
  }, []);

  const getAdherenceColor = (adherence: number) => {
    if (adherence >= 90) return "text-emerald-600 bg-emerald-50";
    if (adherence >= 70) return "text-amber-600 bg-amber-50";
    return "text-red-600 bg-red-50";
  };

  const getAdherenceBarColor = (adherence: number) => {
    if (adherence >= 90) return "bg-emerald-500";
    if (adherence >= 70) return "bg-amber-500";
    return "bg-red-500";
  };

  const getFollowUpBadge = (response: string) => {
    switch (response) {
      case "Feeling Better":
        return "bg-emerald-100 text-emerald-700";
      case "Needs Revisit":
        return "bg-red-100 text-red-700";
      case "Pending":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-slate-100 text-slate-500";
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Prescription Tracker
          </h1>
          <p className="text-slate-500 mt-1 font-medium">
            Monitor patient medication adherence and follow-up responses.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-teal-50 p-3 rounded-xl">
              <Pill className="text-teal-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Active Prescriptions
              </p>
              <p className="text-2xl font-black text-slate-900">
                {stats.active}
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-emerald-50 p-3 rounded-xl">
              <Users className="text-emerald-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Patients on Medication
              </p>
              <p className="text-2xl font-black text-slate-900">
                {stats.patients}
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-emerald-50 p-3 rounded-xl">
              <TrendingUp className="text-emerald-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Average Adherence
              </p>
              <p className="text-2xl font-black text-slate-900">
                {stats.avgAdherence}%
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-amber-50 p-3 rounded-xl">
              <Mail className="text-amber-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Pending Follow-ups
              </p>
              <p className="text-2xl font-black text-slate-900">
                {stats.pendingFollowups}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveTab("prescriptions")}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === "prescriptions"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Prescriptions
          </button>
          <button
            onClick={() => setActiveTab("followups")}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === "followups"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Follow-up Responses
          </button>
        </div>

        {activeTab === "prescriptions" && (
          <>
            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search
                  className="absolute left-4 top-3 text-slate-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search by patient or medication..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
                />
              </div>
              <div className="flex gap-2">
                {(["All", "Active", "Completed"] as FilterStatus[]).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                        filterStatus === status
                          ? "bg-slate-900 text-white"
                          : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <div className="col-span-3">Patient</div>
                <div className="col-span-2">Medication</div>
                <div className="col-span-2">Duration</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-2">Adherence</div>
                <div className="col-span-2">Follow-up</div>
              </div>

              {/* Table Rows */}
              {filteredData.map((row) => (
                <div key={row.id}>
                  <div
                    className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-50 hover:bg-slate-50/50 cursor-pointer transition-colors items-center"
                    onClick={() =>
                      setExpandedRow(expandedRow === row.id ? null : row.id)
                    }
                  >
                    <div className="col-span-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                        {row.patientName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {row.patientName}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {row.patientId}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm font-medium text-slate-800">
                        {row.medication}
                      </p>
                      <p className="text-[10px] text-slate-400">{row.dosage}</p>
                    </div>
                    <div className="col-span-2 text-xs text-slate-500 font-medium">
                      {row.courseDuration}
                    </div>
                    <div className="col-span-1">
                      <span
                        className={`text-[10px] font-black px-2 py-1 rounded-full uppercase ${
                          row.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${getAdherenceBarColor(row.adherence)}`}
                            style={{ width: `${row.adherence}%` }}
                          />
                        </div>
                        <span
                          className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${getAdherenceColor(row.adherence)}`}
                        >
                          {row.adherence}%
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {row.dosesTaken}/{row.totalDoses} doses
                      </p>
                    </div>
                    <div className="col-span-2 flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-2 py-1 rounded-full ${getFollowUpBadge(row.followUpResponse)}`}
                      >
                        {row.followUpResponse}
                      </span>
                      {expandedRow === row.id ? (
                        <ChevronUp size={16} className="text-slate-400" />
                      ) : (
                        <ChevronDown size={16} className="text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  <AnimatePresence>
                    {expandedRow === row.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 py-5 bg-slate-50/80 border-b border-slate-100">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Dose Log */}
                            <div className="lg:col-span-2">
                              <h4 className="text-sm font-bold text-slate-700 mb-3">
                                Dose Log
                              </h4>
                              {row.doses.length > 0 ? (
                                <div className="grid grid-cols-5 gap-2">
                                  {row.doses.map((dose, i) => (
                                    <div
                                      key={i}
                                      className="bg-white p-2 rounded-lg border border-slate-100 text-center"
                                    >
                                      <p className="text-[10px] text-slate-400 font-medium">
                                        {dose.date}
                                      </p>
                                      <div className="flex items-center justify-center gap-1 mt-1">
                                        {dose.taken === dose.total ? (
                                          <Check
                                            size={14}
                                            className="text-emerald-500"
                                          />
                                        ) : (
                                          <X
                                            size={14}
                                            className="text-amber-500"
                                          />
                                        )}
                                        <span className="text-xs font-bold text-slate-700">
                                          {dose.taken}/{dose.total}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-slate-400 italic">
                                  Detailed dose log available when expanded from
                                  patient record.
                                </p>
                              )}
                            </div>

                            {/* Actions & Status */}
                            <div className="space-y-3">
                              <h4 className="text-sm font-bold text-slate-700">
                                Actions
                              </h4>
                              <div className="space-y-2">
                                <button
                                  onClick={() => setHistoryModal(row.id)}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
                                >
                                  <Calendar size={14} />
                                  View Full History
                                </button>
                              </div>
                              <div className="bg-white p-3 rounded-xl border border-slate-100 mt-3">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                  Follow-up Email
                                </p>
                                <p className="text-xs text-slate-600 font-medium">
                                  {row.followUpResponse === "Not Yet Sent"
                                    ? "Will be sent when all medications complete"
                                    : `Response: ${row.followUpResponse}`}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}

              {filteredData.length === 0 && (
                <div className="px-6 py-12 text-center">
                  <p className="text-slate-400 font-medium">
                    No prescriptions found matching your search.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "followups" && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <div className="col-span-3">Patient</div>
              <div className="col-span-3">Medication</div>
              <div className="col-span-2">Course Dates</div>
              <div className="col-span-2">Response</div>
              <div className="col-span-2">Status</div>
            </div>

            {followUpData.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-slate-50 items-center"
              >
                <div className="col-span-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                    {row.patientName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {row.patientName}
                  </p>
                </div>
                <div className="col-span-3">
                  <p className="text-sm font-medium text-slate-800">
                    {row.medication}
                  </p>
                </div>
                <div className="col-span-2 text-xs text-slate-500 font-medium">
                  {row.courseDuration}
                </div>
                <div className="col-span-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-full ${getFollowUpBadge(row.followUpResponse)}`}
                  >
                    {row.followUpResponse}
                  </span>
                </div>
                <div className="col-span-2">
                  {row.followUpResponse === "Needs Revisit" ? (
                    <div className="flex items-center gap-1 text-red-600">
                      <Clock size={12} />
                      <span className="text-xs font-bold">
                        Awaiting appointment
                      </span>
                    </div>
                  ) : row.followUpResponse === "Feeling Better" ? (
                    <div className="flex items-center gap-1 text-emerald-600">
                      <Check size={12} />
                      <span className="text-xs font-bold">Resolved</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-amber-600">
                      <Clock size={12} />
                      <span className="text-xs font-bold">
                        Awaiting response
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {followUpData.length === 0 && (
              <div className="px-6 py-12 text-center">
                <p className="text-slate-400 font-medium">
                  No follow-up responses yet.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full History Modal */}
      <AnimatePresence>
        {historyModal &&
          (() => {
            const rx = MOCK_PATIENT_PRESCRIPTIONS.find(
              (p) => p.id === historyModal,
            );
            if (!rx) return null;
            return (
              <motion.div
                key="history-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                onClick={() => setHistoryModal(null)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
                >
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {rx.medication}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {rx.patientName} &bull; {rx.patientId}
                      </p>
                    </div>
                    <button
                      onClick={() => setHistoryModal(null)}
                      className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                    >
                      <X size={18} className="text-slate-400" />
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    {/* Summary */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-slate-50 rounded-xl">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                          Adherence
                        </p>
                        <p
                          className={`text-xl font-black ${rx.adherence >= 90 ? "text-emerald-600" : rx.adherence >= 70 ? "text-amber-600" : "text-red-600"}`}
                        >
                          {rx.adherence}%
                        </p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-xl">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                          Doses Taken
                        </p>
                        <p className="text-xl font-black text-slate-900">
                          {rx.dosesTaken}/{rx.totalDoses}
                        </p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-xl">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                          Status
                        </p>
                        <p
                          className={`text-sm font-bold ${rx.status === "Active" ? "text-green-600" : "text-slate-500"}`}
                        >
                          {rx.status}
                        </p>
                      </div>
                    </div>
                    {/* Details */}
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 font-medium">
                          Dosage
                        </span>
                        <span className="text-slate-800 font-bold">
                          {rx.dosage}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 font-medium">
                          Course Duration
                        </span>
                        <span className="text-slate-800 font-bold">
                          {rx.courseDuration}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 font-medium">
                          Follow-up Response
                        </span>
                        <span
                          className={`font-bold ${rx.followUpResponse === "Feeling Better" ? "text-emerald-600" : rx.followUpResponse === "Needs Revisit" ? "text-red-600" : "text-amber-600"}`}
                        >
                          {rx.followUpResponse}
                        </span>
                      </div>
                    </div>
                    {/* Dose Log */}
                    {rx.doses.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-slate-700 mb-3">
                          Daily Dose Log
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {rx.doses.map((dose, i) => (
                            <div
                              key={i}
                              className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center"
                            >
                              <p className="text-xs text-slate-400 font-medium">
                                {dose.date}
                              </p>
                              <div className="flex items-center justify-center gap-1 mt-1">
                                {dose.taken === dose.total ? (
                                  <Check
                                    size={14}
                                    className="text-emerald-500"
                                  />
                                ) : (
                                  <X size={14} className="text-amber-500" />
                                )}
                                <span className="text-sm font-bold text-slate-700">
                                  {dose.taken}/{dose.total}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {rx.doses.length === 0 && (
                      <div className="text-center p-6 bg-slate-50 rounded-xl">
                        <p className="text-sm text-slate-400">
                          Detailed dose log will be available once the patient
                          starts logging doses.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </div>
  );
}
