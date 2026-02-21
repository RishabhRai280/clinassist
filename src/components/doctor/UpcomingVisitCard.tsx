"use client";
import React, { useState } from "react";
import {
  User,
  Clock,
  MapPin,
  Video,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
} from "lucide-react";
import { UpcomingAppointment } from "@/types/doctor";
import Link from "next/link";

export const UpcomingVisitCard: React.FC<{
  appointment: UpcomingAppointment;
}> = ({ appointment }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const priorityColors = {
    High: "bg-red-100 text-red-700 ring-red-500/20",
    Medium: "bg-amber-100 text-amber-700 ring-amber-500/20",
    Low: "bg-green-100 text-green-700 ring-green-500/20",
  };

  const showToast = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 3000);
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
      {/* Inline toast notification */}
      {actionMsg && (
        <div className="absolute top-2 left-2 right-2 z-50 bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-2 animate-pulse shadow-lg">
          <CheckCircle2 size={14} />
          {actionMsg}
        </div>
      )}
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors shrink-0">
            <User size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              {appointment.patientName}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ring-1 ${priorityColors[appointment.priority]}`}
              >
                {appointment.priority} Priority
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {appointment.type}
              </span>
            </div>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-slate-300 hover:text-slate-600 p-1"
          >
            <MoreVertical size={20} />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-8 w-44 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
              <Link
                href={
                  appointment.room === "Telehealth"
                    ? `/telehealth/${appointment.id}?role=doctor`
                    : `/doctor/consultation/${appointment.id}`
                }
                onClick={() => setShowMenu(false)}
                className="block w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl"
              >
                {appointment.room === "Telehealth"
                  ? "Start Virtual Call"
                  : "Start Consultation"}
              </Link>
              <button
                onClick={() => {
                  showToast(
                    `Rescheduling ${appointment.patientName} — Notification sent`,
                  );
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Reschedule
              </button>
              <button
                onClick={() => {
                  showToast(
                    `${appointment.patientName}'s appointment cancelled`,
                  );
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-b-xl"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Clock size={14} className="text-slate-400" />
            {appointment.time}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600">
            {appointment.room === "Telehealth" ? (
              <Video size={14} />
            ) : (
              <MapPin size={14} />
            )}
            {appointment.room || "Waiting"}
          </div>
        </div>

        <Link
          href={
            appointment.room === "Telehealth"
              ? `/telehealth/${appointment.id}?role=doctor`
              : `/doctor/consultation/${appointment.id}`
          }
          className="flex items-center gap-1 text-[11px] font-black text-slate-900 uppercase tracking-widest hover:text-blue-600 transition-colors"
        >
          {appointment.room === "Telehealth" ? "Join Call" : "Review Chart"}
          <ChevronRight size={14} />
        </Link>
      </div>
    </div>
  );
};
