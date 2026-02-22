"use client";

import React from "react";
import Image from "next/image";
import {
  Heart,
  Smile,
  AlertCircle,
  Pill,
  Salad,
  CalendarDays,
  MessageCircle,
  ShieldCheck,
  Lightbulb,
} from "lucide-react";
import type { PatientReport } from "@/types/consultation";

export default function PatientReportView({
  report,
}: {
  report: PatientReport;
}) {
  return (
    <div className="space-y-6">
      {/* Friendly header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Image src="/LOGO.png" alt="ClinAssist Logo" width={64} height={64} className="grayscale brightness-0 invert" />
        </div>
        <div className="flex items-center gap-3 mb-2 relative z-10">
          <Heart className="w-6 h-6" />
          <h2 className="text-lg font-black tracking-tight">
            Your Visit Summary
          </h2>
        </div>
        <p className="text-sm text-indigo-100 max-w-lg leading-relaxed">
          Here&apos;s a simple summary of your visit today. Don&apos;t hesitate
          to ask your doctor if anything is unclear.
        </p>
      </div>

      {/* What we found */}
      <Card
        icon={<Smile className="w-5 h-5 text-blue-500" />}
        title="What We Found"
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          {report.whatWeFound}
        </p>
      </Card>

      {/* Simple diagnosis */}
      <Card
        icon={<MessageCircle className="w-5 h-5 text-purple-500" />}
        title="Your Diagnosis"
      >
        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
          <p className="text-sm font-bold text-purple-900">
            {report.diagnosisSimple}
          </p>
        </div>
      </Card>

      {/* Medications */}
      {report.medicationsPrescribed?.length > 0 && (
        <Card
          icon={<Pill className="w-5 h-5 text-pink-500" />}
          title="Your Medications"
        >
          <div className="space-y-3">
            {report.medicationsPrescribed.map((med, i) => (
              <div
                key={i}
                className="bg-pink-50 rounded-xl p-4 border border-pink-100"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-6 h-6 rounded-full bg-pink-200 text-pink-700 flex items-center justify-center text-xs font-black">
                    {i + 1}
                  </span>
                  <span className="font-bold text-sm text-slate-900">
                    {med.name}
                  </span>
                </div>
                <p className="text-sm text-slate-600 ml-8">
                  <strong>What it does:</strong> {med.whatItDoes}
                </p>
                <p className="text-sm text-slate-600 ml-8">
                  <strong>How to take:</strong> {med.howToTake}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Lifestyle Tips */}
      {report.lifestyleTips?.length > 0 && (
        <Card
          icon={<Salad className="w-5 h-5 text-green-500" />}
          title="Lifestyle Tips"
        >
          <ul className="space-y-2">
            {report.lifestyleTips.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-slate-700"
              >
                <Lightbulb className="w-4 h-4 mt-0.5 text-amber-500 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Follow-up */}
      <Card
        icon={<CalendarDays className="w-5 h-5 text-teal-500" />}
        title="Next Steps"
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          {report.nextSteps}
        </p>
        {report.followUpDate && (
          <p className="text-sm text-teal-700 font-bold mt-2">
            Follow-up: {report.followUpDate}
          </p>
        )}
      </Card>

      {/* When to worry */}
      {report.whenToWorry?.length > 0 && (
        <Card
          icon={<AlertCircle className="w-5 h-5 text-red-500" />}
          title="When to Seek Help"
          variant="warn"
        >
          <ul className="space-y-2">
            {report.whenToWorry.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-red-800"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 text-red-400 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Reassurance */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
        <p className="text-sm text-emerald-800 leading-relaxed">
          Your information is protected under HIPAA. This summary is prepared to
          help you understand your health better. Always consult your doctor
          before making changes to your treatment.
        </p>
      </div>
    </div>
  );
}

function Card({
  icon,
  title,
  children,
  variant,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  variant?: "warn";
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${variant === "warn"
          ? "bg-red-50/50 border-red-200"
          : "bg-white border-slate-100"
        }`}
    >
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="text-sm font-black text-slate-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}
