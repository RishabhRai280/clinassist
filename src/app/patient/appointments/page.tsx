"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  User,
  ChevronRight,
  Plus,
  MapPin,
  Video,
  FileText,
  ArrowUpRight,
  X,
  Loader2,
  Video as VideoCamera,
} from "lucide-react";
import Link from "next/link";
import { collection, addDoc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { usePatientData } from "@/hooks/usePatientData";
import { useDoctors } from "@/hooks/useDoctors";
import { useAuth } from "@/context/AuthContext";
import type { Appointment } from "@/types/medical";

export default function PatientAppointments() {
  const { user } = useAuth();
  const { patient, loading, error } = usePatientData();
  const { doctors, loading: doctorsLoading } = useDoctors();

  // Unified Firestore upcoming appointments
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);

  const [showBookForm, setShowBookForm] = useState(false);
  const [expandedSummary, setExpandedSummary] = useState<number | string | null>(null);
  const [formError, setFormError] = useState("");
  const [cancelApptId, setCancelApptId] = useState<number | string | null>(null);

  // Listen to Firestore appointments globally
  useEffect(() => {
    if (!user) return;
    const apptsRef = collection(db, "appointments");
    const q = query(apptsRef, where("patientId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedAppts: Appointment[] = [];
      snapshot.forEach((doc) => {
        fetchedAppts.push({ id: doc.id, ...doc.data() } as Appointment);
      });
      // Sort by date/time ideally, but simple reverse for now
      setUpcoming(fetchedAppts.reverse());
    });

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4 text-blue-600">
          <Loader2 className="w-10 h-10 animate-spin" />
          <p className="font-bold text-slate-600 animate-pulse">
            Loading appointments...
          </p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 text-center text-slate-500">
        <p>Failed to load appointments. Please try again later.</p>
      </div>
    );
  }

  const past = patient.pastAppointments || [];

  const handleCancel = (id: number | string) => {
    setCancelApptId(id);
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const doctorId = (form.elements.namedItem("doctor") as HTMLSelectElement).value;
    const date = (form.elements.namedItem("date") as HTMLInputElement).value;
    const time = (form.elements.namedItem("time") as HTMLInputElement).value;
    const reason = (form.elements.namedItem("reason") as HTMLInputElement)
      .value;
    const type = (form.elements.namedItem("type") as HTMLSelectElement).value as "In-person" | "Telehealth";

    if (!doctorId || !date || !time || !reason || !type) {
      setFormError("Please fill all fields.");
      return;
    }

    const selectedDoctor = doctors.find(d => d.id === doctorId);
    if (!selectedDoctor || !user || !patient) return;

    setFormError("");

    try {
      await addDoc(collection(db, "appointments"), {
        patientId: user.uid,
        patientName: patient.name,
        doctorId: selectedDoctor.id,
        doctor: selectedDoctor.name,
        specialty: "General Physician", // You can expand this based on the doctor profile later
        date,
        time,
        reason,
        type: type,
        status: "Confirmed", // Set to confirmed to show Join Call button instantly for testing
      });
      setShowBookForm(false);
    } catch (err) {
      console.error("Failed to book appointment", err);
      setFormError("Failed to book appointment. Please try again.");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Appointments
            </h1>
            <p className="text-slate-500 font-medium">
              Manage your schedule and connect with your care team.
            </p>
          </div>
          <button
            onClick={() => setShowBookForm(!showBookForm)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 group"
          >
            {showBookForm ? (
              <X size={20} />
            ) : (
              <Plus
                size={20}
                className="group-hover:rotate-90 transition-transform"
              />
            )}
            {showBookForm ? "Close" : "Book Appointment"}
          </button>
        </div>

        {showBookForm && (
          <form
            onSubmit={handleBook}
            className="bg-white p-6 rounded-2xl border border-blue-100 shadow-md space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-900">
              New Appointment
            </h3>
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-2 rounded-xl">
                {formError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                name="doctor"
                defaultValue=""
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="" disabled>Select a doctor</option>
                {doctorsLoading ? (
                  <option disabled>Loading doctors...</option>
                ) : (
                  doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name}
                    </option>
                  ))
                )}
              </select>
              <input
                name="date"
                type="date"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm"
              />
              <input
                name="time"
                type="time"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm"
              />
              <input
                name="reason"
                placeholder="Reason for visit"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm"
              />
              <select
                name="type"
                defaultValue="In-person"
                className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              >
                <option value="In-person">In-person</option>
                <option value="Telehealth">Telehealth (Online Video Call)</option>
              </select>
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700"
            >
              Confirm Booking
            </button>
          </form>
        )}

        {/* Main Content */}
        <div className="space-y-10">
          {/* Upcoming Section */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
              <h2 className="text-xl font-bold text-slate-800">
                Upcoming Visits
              </h2>
              <span className="bg-blue-100 text-blue-600 text-xs font-black px-2.5 py-1 rounded-full uppercase ml-1">
                {upcoming.length} Active
              </span>
            </div>

            <div className="grid gap-6">
              {upcoming.map((app) => (
                <div
                  key={app.id}
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group cursor-pointer relative overflow-hidden"
                >
                  <div
                    className={`absolute top-0 left-0 w-1.5 h-full ${app.status === "Confirmed" ? "bg-green-500" : "bg-amber-500"}`}
                  />

                  <div className="flex flex-col lg:flex-row justify-between gap-6">
                    <div className="flex gap-5">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                        <User size={32} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                            {app.doctor}
                          </h3>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${app.status === "Confirmed"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                              }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <p className="text-blue-600 text-xs font-bold uppercase tracking-widest mb-2">
                          {app.specialty}
                        </p>
                        <p className="text-slate-500 text-sm font-medium">
                          {app.reason}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 lg:border-l lg:pl-8 border-slate-100">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                          <Calendar size={16} className="text-slate-400" />
                          {app.date}
                        </div>
                        <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                          <Clock size={16} className="text-slate-400" />
                          {app.time}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div
                          className={`flex items-center gap-2 text-sm font-bold ${app.type === "Telehealth" ? "text-purple-600" : "text-slate-700"}`}
                        >
                          {app.type === "Telehealth" ? (
                            <Video size={16} />
                          ) : (
                            <MapPin size={16} />
                          )}
                          {app.type}
                        </div>
                        {app.type === "Telehealth" && app.status === "Confirmed" && (
                          <Link
                            href={`/telehealth/${app.id}`}
                            className="text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-lg transition-colors uppercase tracking-widest flex items-center justify-center gap-1.5 w-full mt-1"
                          >
                            <VideoCamera size={14} /> Join Call
                          </Link>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancel(app.id);
                          }}
                          className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest"
                        >
                          Cancel Visit
                        </button>
                      </div>
                      <ChevronRight
                        size={24}
                        className="text-slate-200 group-hover:text-blue-500 group-hover:translate-x-1 transition-all hidden sm:block"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Past Section */}
          <section>
            <h2 className="text-xl font-bold text-slate-800 mb-6 px-1">
              Medical History
            </h2>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50">
              {past.map((app) => (
                <div
                  key={app.id}
                  className="p-5 flex flex-col sm:flex-row justify-between items-center gap-4 hover:bg-slate-50/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                        {app.doctor}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {app.reason} &bull; {app.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase">
                      {app.status}
                    </span>
                    {app.summary && (
                      <button
                        onClick={() =>
                          setExpandedSummary(
                            expandedSummary === app.id ? null : app.id,
                          )
                        }
                        className="flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
                      >
                        Summary
                        <ArrowUpRight size={14} />
                      </button>
                    )}
                  </div>
                  {expandedSummary === app.id && app.summary && (
                    <div className="mt-3 p-4 bg-blue-50 rounded-xl text-sm text-slate-700 font-medium leading-relaxed border border-blue-100">
                      {app.summary}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelApptId !== null && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={() => setCancelApptId(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Cancel Appointment
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Are you sure you want to cancel this appointment? This action
              cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={async () => {
                  try {
                    const { doc, deleteDoc } = await import("firebase/firestore");
                    const { db } = await import("@/lib/firebase");
                    await deleteDoc(doc(db, "appointments", cancelApptId as string));
                  } catch (e) {
                    console.error("Failed to cancel", e);
                  }
                  setCancelApptId(null);
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Yes, Cancel
              </button>
              <button
                onClick={() => setCancelApptId(null)}
                className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
