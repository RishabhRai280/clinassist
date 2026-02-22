"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Heart,
  Pill,
  AlertTriangle,
  FileText,
  Calendar,
  Activity,
  Stethoscope,
  Download,
  ChevronRight,
  Droplets,
  Clock,
  Shield,
  Tag,
} from "lucide-react";
import { PATIENT_MAP, getPatient } from "@/types/consultation";
import { usePatientConsultations } from "@/hooks/usePatientConsultations";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

/* ─── Types for fetched data ─── */
interface UploadedRecord {
  id: string;
  type: string;
  date: string;
  doctor: string;
  institution: string;
  dataUrl: string;
  fileName: string;
}

interface UploadedDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  dataUrl: string;
}

export default function PatientChartPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.id as string;
  const patient = getPatient(patientId);

  // Consultation reports from Firestore (pushed by doctor)
  const { data: consultationData, loading: consLoading } =
    usePatientConsultations(patientId);
  const consultationDocs = consultationData?.documents || [];

  // Uploaded records & documents (from patient self-uploads)
  const [uploadedRecords, setUploadedRecords] = useState<UploadedRecord[]>([]);
  const [uploadedDocuments, setUploadedDocuments] = useState<
    UploadedDocument[]
  >([]);
  const [loadingUploads, setLoadingUploads] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "overview" | "consultations" | "documents" | "records"
  >("overview");

  // Fetch uploaded records & documents for this patient
  // For demo patients, we use their patient ID; in production, this would be the patient's auth UID.
  useEffect(() => {
    async function fetchUploads() {
      try {
        // Try fetching by patient ID (demo) — in production use patient's auth uid
        const recordsSnap = await getDocs(collection(db, "uploaded_records"));
        setUploadedRecords(
          recordsSnap.docs.map((d) => ({
            id: d.id,
            type: d.data().type,
            date: d.data().date,
            doctor: d.data().doctor,
            institution: d.data().institution,
            dataUrl: d.data().dataUrl || "",
            fileName: d.data().fileName || d.data().type,
          })),
        );

        const docsSnap = await getDocs(collection(db, "uploaded_documents"));
        setUploadedDocuments(
          docsSnap.docs.map((d) => ({
            id: d.id,
            name: d.data().name,
            type: d.data().type,
            size: d.data().size,
            date: d.data().date,
            dataUrl: d.data().dataUrl || "",
          })),
        );
      } catch (err) {
        console.error("[PatientChart] Error fetching uploads:", err);
      } finally {
        setLoadingUploads(false);
      }
    }
    fetchUploads();
  }, [patientId]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Critical":
        return "bg-red-100 text-red-700 ring-red-500/20";
      case "Follow-up":
        return "bg-amber-100 text-amber-700 ring-amber-500/20";
      case "Stable":
        return "bg-green-100 text-green-700 ring-green-500/20";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Back button */}
        <button
          onClick={() => router.push("/doctor/directory")}
          className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Directory
        </button>

        {/* Patient Header Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-teal-100">
                {patient.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {patient.name}
                </h1>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <span className="text-sm text-slate-500 font-medium">
                    ID: #{patient.id}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-300" />
                  <span className="text-sm text-slate-500 font-medium">
                    {patient.age} years
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-300" />
                  <span
                    className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ring-1 ${getStatusStyle(patient.status)}`}
                  >
                    {patient.status}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => router.push(`/doctor/consultation/${patient.id}`)}
              className="flex items-center gap-2 px-5 py-3 bg-teal-600 text-white rounded-2xl text-sm font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-100"
            >
              <Stethoscope size={18} />
              Start Consultation
            </button>
          </div>
        </div>

        {/* Quick Info Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-red-50 rounded-xl text-red-500">
                <Droplets size={18} />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Blood Group
              </span>
            </div>
            <p className="text-xl font-black text-slate-900">
              {patient.bloodGroup || "N/A"}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-amber-50 rounded-xl text-amber-500">
                <AlertTriangle size={18} />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Allergies
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {patient.allergies && patient.allergies.length > 0
                ? patient.allergies.join(", ")
                : "None reported"}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-500">
                <Activity size={18} />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Condition
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {patient.condition}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-teal-50 rounded-xl text-teal-500">
                <Clock size={18} />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Last Visit
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {patient.lastVisit}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-1.5">
          {(
            [
              { key: "overview", label: "Overview", icon: Heart },
              {
                key: "consultations",
                label: "Consultations",
                icon: Stethoscope,
              },
              { key: "documents", label: "Documents", icon: FileText },
              { key: "records", label: "Records", icon: Shield },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.key
                  ? "bg-slate-900 text-white shadow-lg"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Current Medications */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-pink-50 rounded-xl text-pink-500">
                  <Pill size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  Current Medications
                </h2>
              </div>
              {patient.currentMedications &&
              patient.currentMedications.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {patient.currentMedications.map((med, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-4 bg-pink-50/50 rounded-xl border border-pink-100"
                    >
                      <Pill size={14} className="text-pink-500 shrink-0" />
                      <span className="text-sm font-bold text-slate-800">
                        {med}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No active medications on file.
                </p>
              )}
            </div>

            {/* Allergies Detail */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-amber-50 rounded-xl text-amber-500">
                  <AlertTriangle size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  Allergies & Sensitivities
                </h2>
              </div>
              {patient.allergies && patient.allergies.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {patient.allergies.map((allergy, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-xl border border-red-100"
                    >
                      <AlertTriangle
                        size={14}
                        className="text-red-500 shrink-0"
                      />
                      <span className="text-sm font-bold text-red-800">
                        {allergy}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                  <p className="text-sm font-bold text-green-700">
                    No known allergies (NKA)
                  </p>
                </div>
              )}
            </div>

            {/* Recent Consultation Summary */}
            {consultationDocs.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 bg-emerald-50 rounded-xl text-emerald-500">
                    <Stethoscope size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Latest Consultation
                  </h2>
                </div>
                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
                  <h3 className="text-sm font-bold text-slate-900 mb-2">
                    {consultationDocs[0].name}
                  </h3>
                  {consultationDocs[0].patientSummary && (
                    <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                      {consultationDocs[0].patientSummary}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} /> {consultationDocs[0].date}
                    </span>
                    <span>{consultationDocs[0].provider}</span>
                    {consultationDocs[0].followUp && (
                      <span className="text-teal-600 font-bold">
                        Follow-up: {consultationDocs[0].followUp}
                      </span>
                    )}
                  </div>
                  {consultationDocs[0].icdCodes?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {consultationDocs[0].icdCodes.map((icd, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10px] font-bold bg-white border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded-full"
                        >
                          <Tag className="w-2.5 h-2.5" />
                          {icd.code} — {icd.description}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
                <p className="text-3xl font-black text-teal-600">
                  {consultationDocs.length}
                </p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                  Consultations
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
                <p className="text-3xl font-black text-blue-600">
                  {uploadedDocuments.length}
                </p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                  Documents
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
                <p className="text-3xl font-black text-purple-600">
                  {uploadedRecords.length}
                </p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                  Uploaded Records
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "consultations" && (
          <div className="space-y-4">
            {consLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
              </div>
            ) : consultationDocs.length > 0 ? (
              consultationDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {doc.name}
                      </h3>
                      <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase mt-1 inline-block">
                        {doc.type}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar size={12} />
                      {doc.date}
                    </div>
                  </div>
                  {doc.patientSummary && (
                    <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                      {doc.patientSummary}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-3">
                    <span className="font-bold">{doc.provider}</span>
                    {doc.followUp && (
                      <span className="text-teal-600 font-bold">
                        Follow-up: {doc.followUp}
                      </span>
                    )}
                  </div>
                  {doc.diagnoses?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {doc.diagnoses.map((d, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                  {doc.icdCodes?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {doc.icdCodes.map((icd, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 text-[10px] font-bold bg-white border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded-full"
                        >
                          <Tag className="w-2.5 h-2.5" />
                          {icd.code} — {icd.description}
                        </span>
                      ))}
                    </div>
                  )}
                  {doc.medications?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {doc.medications.map((med, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 text-[10px] font-bold bg-pink-50 border border-pink-200 text-pink-700 px-2 py-0.5 rounded-full"
                        >
                          <Pill className="w-2.5 h-2.5" />
                          {med}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
                <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-400">
                  No consultation reports yet for this patient.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-4">
            {loadingUploads ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
              </div>
            ) : uploadedDocuments.length > 0 ? (
              uploadedDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4"
                >
                  <div className="bg-teal-50 p-3 rounded-xl text-teal-600 shrink-0">
                    <FileText size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {doc.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                      <span>{doc.type}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <span>{doc.size}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <Calendar size={10} />
                      <span>{doc.date}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (doc.dataUrl) {
                        const a = document.createElement("a");
                        a.href = doc.dataUrl;
                        a.download = doc.name || "document";
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all shrink-0"
                    title="Download"
                  >
                    <Download size={18} />
                  </button>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-400">
                  No documents uploaded by this patient yet.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "records" && (
          <div className="space-y-4">
            {loadingUploads ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
              </div>
            ) : uploadedRecords.length > 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Record
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Date
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Source
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {uploadedRecords.map((rec) => (
                      <tr
                        key={rec.id}
                        className="hover:bg-slate-50/80 transition-all"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-purple-50 p-2 rounded-lg text-purple-500">
                              <FileText size={16} />
                            </div>
                            <span className="text-sm font-bold text-slate-800">
                              {rec.type}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {rec.date}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {rec.doctor} — {rec.institution}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              if (rec.dataUrl) {
                                const a = document.createElement("a");
                                a.href = rec.dataUrl;
                                a.download = rec.fileName || `${rec.type}.pdf`;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                              }
                            }}
                            className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all"
                          >
                            <Download size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
                <Shield className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-400">
                  No medical records uploaded by this patient yet.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
