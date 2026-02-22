"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, RefreshCw, Loader2, AlertTriangle } from "lucide-react";

type ResponseState =
  | "loading"
  | "feeling-better"
  | "need-revisit"
  | "expired"
  | "error";

export default function FollowUpRespondPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [state, setState] = useState<ResponseState>("loading");

  const response = searchParams.get("response");
  const token = searchParams.get("token");
  const followupId = searchParams.get("followupId");

  useEffect(() => {
    // Simulate token validation + response recording
    const timer = setTimeout(() => {
      if (!token || !followupId) {
        setState("error");
        return;
      }

      // In production: POST /api/followup/respond { token, response }
      // For now, route based on response param
      if (response === "feeling-better") {
        setState("feeling-better");
      } else if (response === "need-revisit") {
        setState("need-revisit");
      } else {
        setState("error");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [response, token, followupId]);

  if (state === "loading") {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2
            size={40}
            className="text-emerald-600 animate-spin mx-auto"
          />
          <p className="text-slate-600 font-medium">
            Recording your response...
          </p>
        </div>
      </div>
    );
  }

  if (state === "expired" || state === "error") {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center space-y-4">
          <div className="flex justify-center mb-2">
            <Image src="/LOGO.png" alt="ClinAssist" width={40} height={40} className="object-contain grayscale opacity-50" />
          </div>
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={32} className="text-amber-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Link Expired or Invalid
          </h1>
          <p className="text-slate-500">
            This follow-up link has expired or has already been used. Please log
            in to your ClinAssist account for further assistance.
          </p>
          <button
            onClick={() => router.push("/login")}
            className="mt-4 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (state === "feeling-better") {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center space-y-4">
          <div className="flex justify-center mb-2">
            <Image src="/LOGO.png" alt="ClinAssist" width={40} height={40} className="object-contain" />
          </div>
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={32} className="text-emerald-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Great to hear you&apos;re feeling better!
          </h1>
          <p className="text-slate-500">
            Your response has been recorded. Your doctor has been notified. If
            you need anything in the future, you can log in to your ClinAssist
            account.
          </p>
          <div className="bg-emerald-50 rounded-xl p-4 text-sm text-emerald-800 font-medium">
            ✅ Response recorded: <strong>Feeling Better</strong>
          </div>
          <button
            onClick={() => router.push("/login")}
            className="mt-4 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors"
          >
            Go to ClinAssist
          </button>
        </div>
      </div>
    );
  }

  // need-revisit
  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center space-y-4">
        <div className="flex justify-center mb-2">
          <Image src="/LOGO.png" alt="ClinAssist" width={40} height={40} className="object-contain" />
        </div>
        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
          <RefreshCw size={32} className="text-blue-600" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          We&apos;re sorry to hear that
        </h1>
        <p className="text-slate-500">
          Let&apos;s get you a follow-up appointment. Your doctor has been
          notified that you need to revisit.
        </p>
        <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800 font-medium">
          🔄 Response recorded: <strong>Needs Revisit</strong>
        </div>
        <button
          onClick={() => router.push("/patient/appointments")}
          className="mt-4 w-full px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
        >
          Book Follow-up Appointment
        </button>
        <button
          onClick={() => router.push("/login")}
          className="w-full px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
        >
          Go to ClinAssist
        </button>
      </div>
    </div>
  );
}
