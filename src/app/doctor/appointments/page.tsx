"use client";

import React, { useState, useEffect } from "react";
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
  Plus,
  X,
  Video as VideoCamera,
} from "lucide-react";
import { collection, addDoc, onSnapshot, query, where, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import type { Appointment } from "@/types/medical";

export default function DoctorAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Listen to Firestore appointments assigned to this doctor
  useEffect(() => {
    if (!user) return;
    const apptsRef = collection(db, "appointments");
    const q = query(apptsRef, where("doctorId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedAppts: Appointment[] = [];
      snapshot.forEach((docSnap) => {
        fetchedAppts.push({ id: docSnap.id, ...docSnap.data() } as Appointment);
      });
      // Sort: maybe by time/status. For now, just reverse to show newest first.
      setAppointments(fetchedAppts.reverse());
    });

    return () => unsubscribe();
  }, [user]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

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

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const form = e.target as HTMLFormElement;
    const patientName = (form.elements.namedItem("patient") as HTMLInputElement).value;
    const date = (form.elements.namedItem("date") as HTMLInputElement).value || new Date().toISOString().split("T")[0];
    const time = (form.elements.namedItem("time") as HTMLInputElement).value;
    const type = (form.elements.namedItem("type") as HTMLSelectElement).value as any;
    const priority = (form.elements.namedItem("priority") as HTMLSelectElement).value as any;

    if (!patientName || !time) return;

    const [h, m] = time.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const dh = h % 12 || 12;
    const formattedTime = `${String(dh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;

    try {
      await addDoc(collection(db, "appointments"), {
        doctorId: user.uid,
        doctor: user.displayName || "Doctor",
        patientName: patientName,
        date: date,
        time: formattedTime,
        reason: "Offline Walk-in", // Default for doctor-created ones
        type,
        priority,
        specialty: "General",
        status: "Waiting",
      });
      setShowNewForm(false);
      showToast(`Appointment created for ${patientName} at ${formattedTime}`);
    } catch (err) {
      console.error("Failed to add offline appointment", err);
      showToast("Error creating appointment.");
    }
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
        return <Play size={14} className="text-teal-500 animate-pulse" />;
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
      {/* Toast notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-[100] bg-slate-900 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 max-w-sm animate-pulse">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          {toastMsg}
        </div>
      )}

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
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowNewForm(!showNewForm)}
              className="flex items-center gap-2 px-5 py-3 bg-teal-600 text-white rounded-2xl text-sm font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-100 group"
            >
              {showNewForm ? <X size={18} /> : <Plus size={18} className="group-hover:rotate-90 transition-transform" />}
              {showNewForm ? "Close" : "New Appointment"}
            </button>
            <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-3 pr-2">
                Total Queue
              </span>
              <span className="bg-teal-600 text-white w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm shadow-lg shadow-teal-100">
                {appointments.length}
              </span>
            </div>
          </div>
        </div>

        {/* New Appointment Form */}
        {showNewForm && (
          <form
            onSubmit={handleCreateAppointment}
            className="bg-white p-6 rounded-2xl border border-teal-100 shadow-md space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-900">Create Appointment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                name="patient"
                required
                placeholder="Patient name"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
              <input
                name="time"
                type="time"
                required
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
              <select
                name="type"
                defaultValue="Consultation"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              >
                <option value="Consultation">Consultation</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Emergency">Emergency</option>
                <option value="Telehealth">Telehealth</option>
              </select>
              <select
                name="priority"
                defaultValue="Medium"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-6 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-colors"
              >
                Create Appointment
              </button>
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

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
                      {app.patientName || app.doctor} {/* fallback for old data */}
                    </h3>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ring-1 ${getPriorityBadge(app.priority || "Medium")}`}
                    >
                      {app.priority || "Medium"} Priority
                    </span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <User size={14} className="text-slate-400" />
                      {app.type}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                      <span className="text-slate-900 font-bold">
                        {app.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 mt-6 md:mt-0 w-full md:w-auto">
                  {app.type === "Telehealth" && app.status !== "Waiting" ? (
                    <Link
                      href={`/telehealth/${app.id}?role=doctor`}
                      className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
                    >
                      <VideoCamera size={18} />
                      Start Virtual Call
                    </Link>
                  ) : (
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
                  )}
                  <div className="relative">
                    <button
                      onClick={() =>
                        setOpenMenuId(openMenuId === String(app.id) ? null : String(app.id))
                      }
                      className="p-3 text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 rounded-xl"
                    >
                      <MoreVertical size={20} />
                    </button>
                    {openMenuId === app.id && (
                      <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                        <button
                          onClick={() => {
                            setRescheduleId(String(app.id));
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={async () => {
                            if (!app.id) return;
                            try {
                              const newTime = adjustTime(app.time, 30);
                              await updateDoc(doc(db, "appointments", String(app.id)), { time: newTime });
                            } catch (e) { console.error(e); }
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Postpone 30 min
                        </button>
                        <button
                          onClick={async () => {
                            if (!app.id) return;
                            try {
                              const newTime = adjustTime(app.time, -30);
                              await updateDoc(doc(db, "appointments", String(app.id)), { time: newTime });
                            } catch (e) { console.error(e); }
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Prepone 30 min
                        </button>
                        <button
                          onClick={async () => {
                            if (!app.id) return;
                            try {
                              await updateDoc(doc(db, "appointments", String(app.id)), { priority: "High" });
                            } catch (e) { console.error(e); }
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-3 text-sm font-medium text-amber-600 hover:bg-amber-50"
                        >
                          Mark as Urgent
                        </button>
                        <button
                          onClick={() => {
                            setCancelId(String(app.id));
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
            <div className="w-2 h-2 rounded-full bg-teal-500"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Active Session
            </span>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelId && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={() => setCancelId(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Cancel Appointment
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Are you sure you want to cancel{" "}
              <span className="font-bold text-slate-700">
                {appointments.find((a) => String(a.id) === cancelId)?.patientName}
              </span>
              &apos;s appointment?
            </p>
            <div className="flex gap-3">
              <button
                onClick={async () => {
                  try {
                    await deleteDoc(doc(db, "appointments", cancelId as string));
                    showToast("Appointment cancelled.");
                  } catch (e) {
                    console.error(e);
                    showToast("Failed to cancel.");
                  }
                  setCancelId(null);
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Yes, Cancel
              </button>
              <button
                onClick={() => setCancelId(null)}
                className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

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
              {appointments.find((a) => String(a.id) === rescheduleId)?.patientName}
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
                onClick={async () => {
                  if (rescheduleTime && rescheduleId) {
                    const [h, m] = rescheduleTime.split(":").map(Number);
                    const period = h >= 12 ? "PM" : "AM";
                    const dh = h % 12 || 12;
                    const newTime = `${String(dh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;

                    try {
                      await updateDoc(doc(db, "appointments", rescheduleId), {
                        time: newTime,
                        date: rescheduleDate || undefined
                      });
                      showToast("Appointment rescheduled");
                    } catch (e) {
                      console.error(e);
                      showToast("Failed to reschedule");
                    }
                  }
                  setRescheduleId(null);
                  setRescheduleDate("");
                  setRescheduleTime("");
                }}
                className="flex-1 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-colors"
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
