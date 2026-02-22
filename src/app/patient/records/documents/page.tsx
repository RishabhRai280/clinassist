"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FileText,
  Upload,
  Download,
  Search,
  Calendar,
  Tag,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { usePatientData } from "@/hooks/usePatientData";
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
import { logDocumentUpload } from "@/lib/audit";

const ICD_REFERENCE = [
  {
    code: "Z00.00",
    desc: "Encounter for general adult medical examination without abnormal findings",
  },
  { code: "I10", desc: "Essential (primary) hypertension" },
  { code: "R00.0", desc: "Tachycardia, unspecified" },
  {
    code: "R79.89",
    desc: "Other specified abnormal findings of blood chemistry",
  },
  { code: "R05.9", desc: "Cough, unspecified" },
];

interface UploadedDoc {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  doctor: string;
  icdCodes: string[];
  dataUrl: string;
  mimeType?: string;
}

export default function DocumentsPage() {
  const { patient, loading, error } = usePatientData();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [uploading, setUploading] = useState(false);

  // ── Load persisted uploads from Firestore ──
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "uploaded_documents"),
      where("userId", "==", user.uid),
    );
    const unsub = onSnapshot(q, (snap) => {
      const docs: UploadedDoc[] = snap.docs.map((d) => ({
        id: d.id,
        name: d.data().name,
        type: d.data().type,
        size: d.data().size,
        date: d.data().date,
        doctor: d.data().doctor,
        icdCodes: d.data().icdCodes || [],
        dataUrl: d.data().dataUrl || "",
        mimeType: d.data().mimeType,
      }));
      setUploadedDocs(docs);
    });
    return () => unsub();
  }, [user]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  /** Read file as base64 data URL */
  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      // Read file as base64 data URL and store directly in Firestore
      const dataUrl = await readFileAsDataUrl(file);

      // Format file size
      const sizeKb = Math.round(file.size / 1024);
      const sizeStr =
        sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

      // Persist file + metadata to Firestore
      await addDoc(collection(db, "uploaded_documents"), {
        userId: user?.uid || "anonymous",
        name: file.name,
        mimeType: file.type,
        type: file.type.includes("pdf")
          ? "PDF"
          : file.type.includes("image")
            ? "Image"
            : "Document",
        size: sizeStr,
        fileSize: file.size,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        doctor: "Self Upload",
        icdCodes: [],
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4 text-teal-600">
          <div className="w-12 h-12 border-4 border-teal-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="font-bold text-slate-600 animate-pulse">
            Loading documents...
          </p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 text-center text-slate-500">
        <p>Failed to load documents. Please try again later.</p>
      </div>
    );
  }

  const documents = [...uploadedDocs, ...(patient.documents || [])];

  const filtered = documents.filter(
    (d) =>
      !searchQuery ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.icdCodes.some((c) =>
        c.toLowerCase().includes(searchQuery.toLowerCase()),
      ) ||
      d.doctor.toLowerCase().includes(searchQuery.toLowerCase()),
  );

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
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Documents & ICD Codes
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              Manage clinical documents and associated ICD-10 codes.
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-5 py-3 bg-teal-600 text-white rounded-2xl text-sm font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-100 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Upload size={18} />
            )}
            {uploading ? "Uploading..." : "Upload Document"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.jpg,.png"
            onChange={handleUpload}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Documents List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="relative">
              <Search className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
              <input
                type="search"
                placeholder="Search documents, ICD codes, or doctors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 outline-none shadow-sm"
              />
            </div>

            <div className="space-y-4">
              {filtered.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="bg-teal-50 p-3 rounded-xl text-teal-600 shrink-0">
                        <FileText size={22} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {doc.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {doc.type} &bull; {doc.size}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                          <Calendar size={12} />
                          {doc.date}
                          <span className="w-1 h-1 rounded-full bg-slate-300" />
                          {doc.doctor}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {doc.icdCodes.map((code) => (
                            <span
                              key={code}
                              className="flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-bold"
                            >
                              <Tag size={10} />
                              {code}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const uploaded = doc as UploadedDoc;
                        if (uploaded.dataUrl) {
                          // Trigger real file download from the stored base64
                          const a = document.createElement("a");
                          a.href = uploaded.dataUrl;
                          a.download = uploaded.name || "document";
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                        } else {
                          showToast(`No downloadable file for "${doc.name}".`);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all shrink-0"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ICD Code Reference */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm sticky top-24">
              <h2 className="text-lg font-bold text-slate-800 mb-4">
                ICD-10 Reference
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Codes associated with your clinical documents.
              </p>
              <div className="space-y-3">
                {ICD_REFERENCE.map((icd) => (
                  <div
                    key={icd.code}
                    className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100"
                  >
                    <div className="text-xs font-black text-emerald-700">
                      {icd.code}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {icd.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
