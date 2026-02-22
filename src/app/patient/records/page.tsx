"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FileText,
  Download,
  Calendar,
  Search,
  Filter,
  ArrowUpRight,
  Upload,
  X,
  Stethoscope,
  Pill,
  Tag,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { usePatientData } from "@/hooks/usePatientData";
import { usePatientConsultations } from "@/hooks/usePatientConsultations";
import { VitalCard } from "@/components/patient/VitalCard";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { logRecordAccess, logDocumentUpload } from "@/lib/audit";

interface UploadedRecord {
  id: string;
  type: string;
  date: string;
  doctor: string;
  institution: string;
  status: string;
  dataUrl: string;
  fileName: string;
}

export default function PatientRecords() {
  const { patient, loading, error } = usePatientData();
  const { user } = useAuth();
  // Read consultation reports pushed by doctors (for all demo patient IDs)
  const { data: consultations101 } = usePatientConsultations("101");
  const { data: consultations102 } = usePatientConsultations("102");
  const consultationDocs = [
    ...(consultations101?.documents || []),
    ...(consultations102?.documents || []),
  ];
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filterType, setFilterType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedRecords, setUploadedRecords] = useState<UploadedRecord[]>([]);

  // ── Load persisted uploads from Firestore ──
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "uploaded_records"),
      where("userId", "==", user.uid),
    );
    const unsub = onSnapshot(q, (snap) => {
      const docs: UploadedRecord[] = snap.docs.map((d) => ({
        id: d.id,
        type: d.data().type,
        date: d.data().date,
        doctor: d.data().doctor,
        institution: d.data().institution,
        status: d.data().status,
        dataUrl: d.data().dataUrl || "",
        fileName: d.data().fileName || d.data().type,
      }));
      setUploadedRecords(docs);
    });
    return () => unsub();
  }, [user]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4 text-teal-600">
          <div className="w-12 h-12 border-4 border-teal-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="font-bold text-slate-600 animate-pulse">
            Loading medical records...
          </p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 text-center text-slate-500">
        <p>Failed to load medical records. Please try again later.</p>
      </div>
    );
  }

  const filteredRecords = [
    ...uploadedRecords,
    ...(patient.recentRecords || []),
  ].filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.doctor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = !filterType || r.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleExport = () => {
    const headers = "ID,Type,Date,Doctor,Institution,Status";
    const rows = (patient.recentRecords || []).map(
      (r) =>
        `${r.id},${r.type},${r.date},${r.doctor},${r.institution},${r.status}`,
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medical-records-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  /** Read file as base64 data URL */
  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Firestore doc limit ~1 MB; base64 adds ~33% overhead → cap at 700 KB
    if (file.size > 700 * 1024) {
      showToast("File too large (max 700 KB). Please choose a smaller file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      // Read file as base64 and store directly in Firestore
      const dataUrl = await readFileAsDataUrl(file);

      await addDoc(collection(db, "uploaded_records"), {
        userId: user?.uid || "anonymous",
        type: file.name.replace(/\.[^/.]+$/, ""),
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        doctor: "Self Upload",
        institution: "Uploaded Document",
        status: "Uploaded",
        dataUrl,
        createdAt: serverTimestamp(),
      });

      if (user)
        logDocumentUpload(user.uid, patient?.name || "Patient", file.name);
      showToast(`"${file.name}" uploaded successfully!`);
    } catch (err) {
      console.error("Upload failed:", err);
      showToast("Upload failed. Please check your connection and try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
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
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Medical Records
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              Manage and monitor your clinical history in one place.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              <Download size={18} />
              Export Data
            </button>
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-100 disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Upload size={18} />
              )}
              {uploading ? "Uploading..." : "Upload Record"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.png"
              onChange={handleFileSelect}
            />
          </div>
        </div>

        {/* Top Grid: Vitals and Score */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Vitals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {(patient.vitals || []).slice(0, 3).map((vital, idx) => (
                <VitalCard key={idx} vital={vital} />
              ))}
            </div>

            {/* Visit Summary & Lab Results */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4">
                  Visit Summary
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                    <span className="text-sm text-slate-500">Total Visits</span>
                    <span className="text-sm font-bold text-slate-900">
                      {patient.totalVisits ?? "--"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                    <span className="text-sm text-slate-500">Last Visit</span>
                    <span className="text-sm font-bold text-slate-900">
                      {patient.lastVisitDate
                        ? new Date(patient.lastVisitDate).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric", year: "numeric" },
                          )
                        : "--"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                    <span className="text-sm text-slate-500">Upcoming</span>
                    <span className="text-sm font-bold text-teal-600">
                      {patient.nextVisitDate
                        ? new Date(patient.nextVisitDate).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric", year: "numeric" },
                          )
                        : "--"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                    <span className="text-sm text-slate-500">
                      Primary Doctor
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {patient.primaryDoctor || "--"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4">
                  Recent Lab Results
                </h2>
                <div className="space-y-3">
                  {(patient.labResults || []).map((lab, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-800">
                          {lab.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {lab.value}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          lab.status === "Normal"
                            ? "bg-green-100 text-green-700"
                            : lab.status === "Borderline"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {lab.status}
                      </span>
                    </div>
                  ))}
                  {(!patient.labResults || patient.labResults.length === 0) && (
                    <p className="text-sm text-slate-500 text-center py-2">
                      No lab results available.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            {/* Recent Records Sidebar */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800">
                  Recent Activity
                </h2>
                <button
                  onClick={() =>
                    showToast(
                      "Showing all activity records in the table below.",
                    )
                  }
                  className="text-teal-600 text-sm font-bold hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="space-y-6 relative before:absolute before:inset-0 before:left-4 before:my-2 before:w-0.5 before:bg-slate-100">
                {(patient.recentRecords || []).map((record, idx) => (
                  <div key={record.id} className="relative pl-10 group">
                    <div className="absolute left-2.5 -top-0.5 w-3.5 h-3.5 rounded-full border-2 border-white bg-teal-500 z-10 group-hover:scale-125 transition-transform" />
                    <div className="p-4 rounded-xl border border-slate-50 bg-slate-50/50 group-hover:bg-white group-hover:border-teal-100 group-hover:shadow-md transition-all cursor-pointer">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-slate-900 text-sm">
                          {record.type}
                        </h3>
                        <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full uppercase">
                          {record.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-3">
                        {record.institution}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                        <Calendar size={12} />
                        {record.date}
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        {record.doctor}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Consultation Reports (pushed by doctor via Firestore) */}
        {consultationDocs.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Stethoscope className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-800">
                Recent Consultation Reports
              </h2>
              <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase">
                {consultationDocs.length} new
              </span>
            </div>
            <div className="space-y-4">
              {consultationDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="border border-emerald-100 bg-emerald-50/50 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {doc.name}
                    </h3>
                    <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      {doc.type}
                    </span>
                  </div>
                  {doc.patientSummary && (
                    <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                      {doc.patientSummary}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {doc.date}
                    </span>
                    <span>{doc.provider}</span>
                    {doc.followUp && (
                      <span className="text-teal-600 font-bold">
                        Follow-up: {doc.followUp}
                      </span>
                    )}
                  </div>
                  {/* ICD Codes */}
                  {doc.icdCodes?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {doc.icdCodes.map((icd, icdIdx) => (
                        <span
                          key={icdIdx}
                          className="inline-flex items-center gap-1 text-[10px] font-bold bg-white border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded-full"
                        >
                          <Tag className="w-2.5 h-2.5" />
                          {icd.code} — {icd.description}
                        </span>
                      ))}
                    </div>
                  )}
                  {/* Medications */}
                  {doc.medications?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {doc.medications.map((med, medIdx) => (
                        <span
                          key={medIdx}
                          className="inline-flex items-center gap-1 text-[10px] font-bold bg-pink-50 border border-pink-200 text-pink-700 px-2 py-0.5 rounded-full"
                        >
                          <Pill className="w-2.5 h-2.5" />
                          {med}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Records Table/List */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">
              Clinical Documentation
            </h2>
            <div className="flex gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Search records..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all w-full sm:w-64"
                />
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowFilter(!showFilter)}
                  className={`p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600 ${filterType ? "ring-2 ring-teal-500" : ""}`}
                >
                  <Filter size={20} />
                </button>
                {showFilter && (
                  <div className="absolute right-0 top-12 w-44 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                    <button
                      onClick={() => {
                        setFilterType(null);
                        setShowFilter(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-t-xl"
                    >
                      All Types
                    </button>
                    <button
                      onClick={() => {
                        setFilterType("Blood Work");
                        setShowFilter(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Blood Work
                    </button>
                    <button
                      onClick={() => {
                        setFilterType("Imaging");
                        setShowFilter(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Imaging
                    </button>
                    <button
                      onClick={() => {
                        setFilterType("Cardiology");
                        setShowFilter(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-b-xl"
                    >
                      Cardiology
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Document Name
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-teal-100/50 p-2 rounded-lg text-teal-600">
                          <FileText size={18} />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {record.type} Report
                          </div>
                          <div className="text-xs text-slate-500">
                            ID: {record.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                        {record.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                      {record.date}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                      {record.doctor}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            const rec = record as UploadedRecord;
                            if (rec.dataUrl) {
                              const a = document.createElement("a");
                              a.href = rec.dataUrl;
                              a.download = rec.fileName || `${record.type}.pdf`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                            } else {
                              showToast(
                                `No downloadable file for ${record.type} (${record.id}).`,
                              );
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all"
                          title="Download"
                        >
                          <Download size={18} />
                        </button>
                        <button
                          onClick={() => {
                            const rec = record as UploadedRecord;
                            if (rec.dataUrl) {
                              window.open(rec.dataUrl, "_blank");
                            } else {
                              showToast(
                                `Opening ${record.type} Report from ${record.doctor}`,
                              );
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all"
                          title="Open"
                        >
                          <ArrowUpRight size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
