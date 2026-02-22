"use client";

import React from "react";
import { RefreshCw, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FollowUpRevisitPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center space-y-6">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
          <RefreshCw size={40} className="text-blue-600" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          Let&apos;s Get You a Follow-up
        </h1>
        <p className="text-slate-500 leading-relaxed">
          We&apos;re sorry to hear you&apos;re not feeling better yet. Your
          doctor has been notified and is ready to help.
        </p>
        <p className="text-slate-500 text-sm">
          Please book a follow-up appointment at your convenience. Your
          prescribing doctor will be pre-selected.
        </p>
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-blue-800 text-sm font-bold">
            🔄 Your response has been recorded
          </p>
        </div>
        <button
          onClick={() => router.push("/patient/appointments")}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
        >
          <Calendar size={18} />
          Book Follow-up Appointment
        </button>
        <button
          onClick={() => router.push("/")}
          className="w-full px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
        >
          Go to ClinAssist Home
        </button>
      </div>
    </div>
  );
}
