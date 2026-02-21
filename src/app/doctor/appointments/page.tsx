"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Clock,
  User,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  MoreVertical,
  Play,
  Calendar,
} from "lucide-react";

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([
    {
      id: "501",
      time: "09:00 AM",
      patient: "Sakshi Deshmukh",
      type: "Emergency",
      priority: "High",
      waitTime: "15m",
      status: "Waiting",
    },
    {
      id: "502",
      time: "10:30 AM",
      patient: "Pratik Bhopi",
      type: "Follow-up",
      priority: "Low",
      waitTime: "5m",
      status: "In Progress",
    },
    {
      id: "503",
      time: "11:15 AM",
      patient: "Rishabh Rai",
      type: "Consultation",
      priority: "Medium",
      waitTime: "0m",
      status: "Upcoming",
    },

  ]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");

  const adjustTime = (timeStr: string, minutes: number): string => {
    const [time, period] = timeStr.split(" ");
    let [hours, mins] = time.split(":").map(Number);
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440;
    const h = Math.floor(total / 60);
    const m = total % 60;
    const p = h >= 12 ? "PM" : "AM";
    const dh = h % 12 || 12;
    return `${String(dh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${p}`;
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-600 ring-red-500/20";
      case "Medium":
        return "bg-amber-100 text-amber-600 ring-amber-500/20";
      case "Low":
        return "bg-green-100 text-green-600 ring-green-500/20";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "In Progress":
        return <Play size={14} className="text-blue-500 animate-pulse" />;
      case "Waiting":
        return <Clock size={14} className="text-amber-500" />;
      case "Upcoming":
        return <Calendar size={14} className="text-slate-400" />;
      default:
        return <CheckCircle2 size={14} />;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Triage & Appointments
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Manage your daily consultation queue and emergency triage.
            </p>
          </div>
          <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-3 pr-2">
              Total Queue
            </span>
            <span className="bg-blue-600 text-white w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm shadow-lg shadow-blue-100">
              {appointments.length}
            </span>
          </div>
        </div>

        {/* Queue Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-red-50 p-3 rounded-xl">
              <AlertTriangle className="text-red-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Urgent
              </p>
              <p className="text-lg font-bold text-slate-900">1 Patient</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-amber-50 p-3 rounded-xl">
              <Clock className="text-amber-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Avg. Wait
              </p>
              <p className="text-lg font-bold text-slate-900">12 mins</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-xl">
              <CheckCircle2 className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Completed
              </p>
              <p className="text-lg font-bold text-slate-900">8 Today</p>
            </div>
          </div>
        </div>

        {/* Main Queue */}
        <div className="grid gap-4">
          {appointments.map((app) => (
            <div
              key={app.id}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between hover:shadow-md transition-all group border-l-4 border-l-transparent hover:border-l-blue-600"
            >
              <div className="flex flex-col md:flex-row items-center gap-8 w-full">
                {/* Time & Status */}
                <div className="flex flex-col items-center md:items-start shrink-0">
                  <div className="text-xl font-black text-slate-900 tracking-tight">
                    {app.time}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    {getStatusIcon(app.status)}
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {app.status}
                    </span>
                  </div>
                </div>

                <div className="hidden md:block w-px h-12 bg-slate-100"></div>

                {/* Patient Info */}
                <div className="flex-1 text-center md:text-left">
                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight">
                      {app.patient}
                    </h3>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ring-1 ${getPriorityBadge(app.priority)}`}
                    >
                      {app.priority} Priority
                    </span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <User size={14} className="text-slate-400" />
                      {app.type}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                      Wait:{" "}
                      <span className="text-slate-900 font-bold">
                        {app.waitTime}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 mt-6 md:mt-0 w-full md:w-auto">
                  <Link
                    href={`/doctor/consultation/${app.id}`}
                    className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 group/btn"
                  >
                    {app.status === "In Progress"
                      ? "Resume"
                      : "Start Consultation"}
                    <ChevronRight
                      size={18}
                      className="group-hover/btn:translate-x-1 transition-transform"
                    />
                  </Link>
                  <div className="relative">
                    <button
                      onClick={() =>
                        setOpenMenuId(openMenuId === app.id ? null : app.id)
                      }
                      className="p-3 text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 rounded-xl"
                    >
                      <MoreVertical size={20} />
                    </button>
                    {openMenuId === app.id && (
                      <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                        <button
                          onClick={() => {
                            setRescheduleId(app.id);
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => {
                            setAppointments((prev) =>
                              prev.map((a) =>
                                a.id === app.id
                                  ? { ...a, time: adjustTime(a.time, 30) }
                                  : a,
                              ),
                            );
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Postpone 30 min
                        </button>
                        <button
                          onClick={() => {
                            setAppointments((prev) =>
                              prev.map((a) =>
                                a.id === app.id
                                  ? { ...a, time: adjustTime(a.time, -30) }
                                  : a,
                              ),
                            );
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Prepone 30 min
                        </button>
                        <button
                          onClick={() => {
                            setAppointments((prev) =>
                              prev.map((a) =>
                                a.id === app.id
                                  ? { ...a, priority: "High" }
                                  : a,
                              ),
                            );
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-amber-600 hover:bg-amber-50"
                        >
                          Mark as Urgent
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Cancel ${app.patient}?`)) {
                              setAppointments((prev) =>
                                prev.filter((a) => a.id !== app.id),
                              );
                            }
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-b-xl"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-8 py-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Emergency
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Active Session
            </span>
          </div>
        </div>
      </div>

      {/* Reschedule Modal */}
      {rescheduleId && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={() => setRescheduleId(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Reschedule Appointment
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Patient:{" "}
              {appointments.find((a) => a.id === rescheduleId)?.patient}
            </p>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">
                  New Date
                </label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">
                  New Time
                </label>
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  if (rescheduleTime) {
                    const [h, m] = rescheduleTime.split(":").map(Number);
                    const period = h >= 12 ? "PM" : "AM";
                    const dh = h % 12 || 12;
                    const newTime = `${String(dh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
                    setAppointments((prev) =>
                      prev.map((a) =>
                        a.id === rescheduleId ? { ...a, time: newTime } : a,
                      ),
                    );
                  }
                  setRescheduleId(null);
                  setRescheduleDate("");
                  setRescheduleTime("");
                }}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
              >
                Confirm
              </button>
              <button
                onClick={() => {
                  setRescheduleId(null);
                  setRescheduleDate("");
                  setRescheduleTime("");
                }}
                className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
