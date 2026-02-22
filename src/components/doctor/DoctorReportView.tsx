"use client";

import React from "react";
import Image from "next/image";
import {
  FileText,
  Stethoscope,
  AlertTriangle,
  Pill,
  Activity,
  ClipboardList,
  ShieldCheck,
  FlaskConical,
  CalendarCheck,
  Tag,
  BadgeCheck,
  BadgeAlert,
  HeartPulse,
  Beaker,
} from "lucide-react";
import type { DoctorReport } from "@/types/consultation";

export default function DoctorReportView({ report }: { report: DoctorReport }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/10 p-2 rounded-xl border border-blue-500/20">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <h2 className="text-xl font-black tracking-tight uppercase">Clinical Report</h2>
          </div>
          <div className="flex items-center gap-2 opacity-80 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
            <Image
              src="/LOGO.png"
              alt="ClinAssist Logo"
              width={24}
              height={24}
              className="object-contain"
            />
            <span className="text-xs font-bold tracking-widest uppercase">ClinAssist</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">
              Patient
            </span>
            <p className="font-bold">{report.patientName}</p>
          </div>
          <div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">
              Age
            </span>
            <p className="font-bold">{report.patientAge} yrs</p>
          </div>
          <div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">
              Date
            </span>
            <p className="font-bold">{report.dateOfVisit}</p>
          </div>
          <div>
            <span className="text-slate-400 text-xs uppercase tracking-wider">
              Chief Complaint
            </span>
            <p className="font-bold text-amber-300">{report.chiefComplaint}</p>
          </div>
        </div>
      </div>

      {/* HPI */}
      <Section
        icon={<ClipboardList className="w-4 h-4" />}
        title="History of Present Illness"
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          {report.historyOfPresentIllness}
        </p>
      </Section>

      {/* SOAP Note */}
      <Section icon={<Stethoscope className="w-4 h-4" />} title="SOAP Note">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(["subjective", "objective", "assessment", "plan"] as const).map(
            (key) => (
              <div
                key={key}
                className="bg-slate-50 rounded-xl p-4 border border-slate-100"
              >
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {report.soap[key]}
                </p>
              </div>
            ),
          )}
        </div>
      </Section>

      {/* Vitals */}
      {report.vitalsExtracted?.length > 0 && (
        <Section
          icon={<Activity className="w-4 h-4" />}
          title="Vitals Extracted"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {report.vitalsExtracted.map((v, i) => (
              <div
                key={i}
                className={`rounded-xl p-3 border text-center ${v.status === "critical"
                  ? "bg-red-50 border-red-200"
                  : v.status === "caution"
                    ? "bg-amber-50 border-amber-200"
                    : "bg-green-50 border-green-200"
                  }`}
              >
                <p className="text-xs font-bold text-slate-500 uppercase">
                  {v.name}
                </p>
                <p className="text-lg font-black text-slate-900">
                  {v.value}
                  <span className="text-xs font-medium text-slate-400 ml-1">
                    {v.unit}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Diagnoses with ICD Codes + Treatment Suggestions */}
      {report.diagnoses?.length > 0 && (
        <Section
          icon={<Tag className="w-4 h-4" />}
          title="Diagnoses, ICD-10 & Suggested Treatments"
        >
          <div className="space-y-4">
            {report.diagnoses.map((d, i) => (
              <div
                key={i}
                className="bg-indigo-50 rounded-xl border border-indigo-100 overflow-hidden"
              >
                {/* Diagnosis header */}
                <div className="p-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900">
                      {d.condition}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${d.confidence === "High"
                        ? "bg-green-100 text-green-700"
                        : d.confidence === "Medium"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-700"
                        }`}
                    >
                      {d.confidence}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <code className="text-xs font-mono bg-white px-2 py-0.5 rounded border text-indigo-700 font-bold">
                      {d.icdCode.code}
                    </code>
                    <span className="text-xs text-slate-500">
                      {d.icdCode.description}
                    </span>
                    {d.icdCode.isValidated ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        <BadgeCheck className="w-3 h-3" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                        <BadgeAlert className="w-3 h-3" /> Unverified
                      </span>
                    )}
                  </div>
                </div>

                {/* Treatment suggestions panel */}
                {d.suggestedTreatments?.length ||
                  d.supportiveCare?.length ||
                  d.recommendedLabOrders?.length ? (
                  <div className="border-t border-indigo-100 bg-white/60 p-4 space-y-3">
                    {d.suggestedTreatments &&
                      d.suggestedTreatments.length > 0 && (
                        <div>
                          <h5 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                            <HeartPulse className="w-3 h-3" /> Suggested
                            Treatments
                          </h5>
                          <ul className="space-y-1">
                            {d.suggestedTreatments.map((t, ti) => (
                              <li
                                key={ti}
                                className="text-xs text-slate-700 flex items-start gap-2"
                              >
                                <span className="text-indigo-400 mt-0.5">
                                  •
                                </span>
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {d.supportiveCare && d.supportiveCare.length > 0 && (
                      <div>
                        <h5 className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" /> Supportive Care
                        </h5>
                        <ul className="space-y-1">
                          {d.supportiveCare.map((s, si) => (
                            <li
                              key={si}
                              className="text-xs text-slate-600 flex items-start gap-2"
                            >
                              <span className="text-teal-400 mt-0.5">•</span>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {d.recommendedLabOrders &&
                      d.recommendedLabOrders.length > 0 && (
                        <div>
                          <h5 className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                            <Beaker className="w-3 h-3" /> Recommended Labs
                          </h5>
                          <div className="flex flex-wrap gap-1.5">
                            {d.recommendedLabOrders.map((lab, li) => (
                              <span
                                key={li}
                                className="px-2 py-0.5 bg-purple-50 text-purple-700 text-[10px] font-bold rounded-full border border-purple-100"
                              >
                                {lab}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Medications */}
      {report.medications?.length > 0 && (
        <Section icon={<Pill className="w-4 h-4" />} title="Medications">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider border-b">
                  <th className="pb-2 pr-4">Drug</th>
                  <th className="pb-2 pr-4">Dosage</th>
                  <th className="pb-2 pr-4">Frequency</th>
                  <th className="pb-2 pr-4">Duration</th>
                  <th className="pb-2">Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.medications.map((m, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-4 font-bold text-slate-900">
                      {m.name}
                    </td>
                    <td className="py-2 pr-4 text-slate-600">{m.dosage}</td>
                    <td className="py-2 pr-4 text-slate-600">{m.frequency}</td>
                    <td className="py-2 pr-4 text-slate-600">{m.duration}</td>
                    <td className="py-2 text-slate-600">{m.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {/* Lab Orders */}
      {report.labOrdersSuggested?.length > 0 && (
        <Section
          icon={<FlaskConical className="w-4 h-4" />}
          title="Suggested Lab Orders"
        >
          <div className="flex flex-wrap gap-2">
            {report.labOrdersSuggested.map((lab, i) => (
              <span
                key={i}
                className="px-3 py-1.5 bg-purple-50 text-purple-700 text-xs font-bold rounded-full border border-purple-100"
              >
                {lab}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Risk Flags */}
      {report.riskFlags?.length > 0 && (
        <Section
          icon={<AlertTriangle className="w-4 h-4 text-red-500" />}
          title="Risk Flags"
          variant="danger"
        >
          <ul className="space-y-2">
            {report.riskFlags.map((flag, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-red-800"
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-red-500" />
                {flag}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Follow-up + HIPAA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Section icon={<CalendarCheck className="w-4 h-4" />} title="Follow-up">
          <p className="text-sm text-slate-700">
            {report.followUpRecommendation}
          </p>
        </Section>
        <Section
          icon={<ShieldCheck className="w-4 h-4 text-emerald-600" />}
          title="HIPAA Notes"
        >
          <p className="text-sm text-slate-700">
            {report.hipaaComplianceNotes}
          </p>
        </Section>
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
  variant,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  variant?: "danger";
}) {
  return (
    <div
      className={`bg-white rounded-2xl border p-5 ${variant === "danger"
        ? "border-red-200 bg-red-50/50"
        : "border-slate-100"
        }`}
    >
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}
