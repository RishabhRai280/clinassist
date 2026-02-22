"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FollowUpThankYouPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 size={40} className="text-emerald-600" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">Thank You!</h1>
        <p className="text-slate-500 leading-relaxed">
          We&apos;re glad to hear you&apos;re feeling better! Your response has
          been recorded and your doctor has been notified.
        </p>
        <p className="text-slate-500 text-sm">
          If you need anything in the future, you can always log in to your
          ClinAssist account or contact your healthcare provider directly.
        </p>
        <div className="bg-emerald-50 rounded-xl p-4">
          <p className="text-emerald-800 text-sm font-bold">
            ✅ Your follow-up is complete
          </p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="w-full px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors"
        >
          Go to ClinAssist Home
        </button>
      </div>
    </div>
  );
}
