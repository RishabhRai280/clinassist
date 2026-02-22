"use client";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { logEmrSync } from "@/lib/audit";

interface ConsultationRecord {
  id: string;
  date: string;
  patientName: string;
  reason: string;
  icdCode?: string;
  icdDescription?: string;
  type?: string;
  fhirSynced?: boolean;
  fhirResponseId?: string;
  _createdAt?: number;
}

export default function DoctorHistory() {
  const { user, userProfile } = useAuth();
  const [history, setHistory] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Load real consultations from Firestore (created by telehealth save)
  useEffect(() => {
    if (!user) return;

    // Query by doctorId only — sort client-side to avoid needing a composite Firestore index
    const q = query(
      collection(db, "consultations"),
      where("doctorId", "==", user.uid),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const records: ConsultationRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            date:
              data.date ||
              data.createdAt?.toDate?.()?.toISOString?.()?.split("T")[0] ||
              "—",
            patientName: data.patientName || "Unknown",
            reason:
              data.reason || data.transcript?.slice(0, 60) || "Consultation",
            icdCode: data.icdCode,
            icdDescription: data.icdDescription,
            type: data.type || "in-person",
            fhirSynced: data.fhirSynced || false,
            fhirResponseId: data.fhirResponseId,
            _createdAt: data.createdAt?.toDate?.()?.getTime?.() || 0,
          };
        });
        // Sort newest first client-side
        records.sort((a, b) => (b._createdAt || 0) - (a._createdAt || 0));
        setHistory(records);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading consultations:", err);
        setLoading(false);
      },
    );

    return () => unsub();
  }, [user]);

  // Sync a consultation to the FHIR server via our API route
  const handleSync = async (record: ConsultationRecord) => {
    setSyncingId(record.id);
    setSyncError(null);

    try {
      const res = await fetch("/api/fhir-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync",
          patient: { name: record.patientName },
          doctor: userProfile?.name || "Doctor",
          reason: record.reason,
          date: record.date,
          type: record.type || "in-person",
          icdCode: record.icdCode,
          icdDescription: record.icdDescription,
        }),
      });

      const data = await res.json();

      if (data.success) {
        // Update Firestore document with sync status
        await updateDoc(doc(db, "consultations", record.id), {
          fhirSynced: true,
          fhirResponseId: data.responseId || null,
          fhirSyncedAt: new Date().toISOString(),
        });
        logEmrSync(
          user?.uid || "",
          userProfile?.name || "",
          "success",
          `Synced consultation ${record.id} to FHIR (${data.resourcesCreated} resources)`,
        );
      } else {
        setSyncError(data.error || "Sync failed");
        logEmrSync(
          user?.uid || "",
          userProfile?.name || "",
          "failure",
          `FHIR sync failed for ${record.id}: ${data.error}`,
        );
      }
    } catch (err: any) {
      setSyncError(err.message || "Network error");
      logEmrSync(
        user?.uid || "",
        userProfile?.name || "",
        "failure",
        `FHIR sync error for ${record.id}: ${err.message}`,
      );
    } finally {
      setSyncingId(null);
    }
  };

  // Sync all pending records
  const handleSyncAll = async () => {
    const pending = history.filter((r) => !r.fhirSynced);
    for (const record of pending) {
      await handleSync(record);
    }
  };

  const pendingCount = history.filter((r) => !r.fhirSynced).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            History & EMR Sync
          </h1>
          <p className="text-slate-600 mt-1">
            Review past consultation transcripts and push data to your external
            FHIR server.
          </p>
        </div>
        {pendingCount > 0 && (
          <button
            onClick={handleSyncAll}
            className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-4 rounded-md transition-colors text-sm"
          >
            Sync All Pending ({pendingCount})
          </button>
        )}
      </div>

      {syncError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
          {syncError}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-lg shadow-sm border p-12 text-center text-slate-500">
          Loading consultations…
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border p-12 text-center text-slate-500">
          <p className="text-lg font-medium">No consultations yet</p>
          <p className="text-sm mt-1">
            Consultation records will appear here after you save them from a
            telehealth session or in-person consultation.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="p-4 text-sm font-semibold text-slate-600">
                  Date
                </th>
                <th className="p-4 text-sm font-semibold text-slate-600">
                  Patient
                </th>
                <th className="p-4 text-sm font-semibold text-slate-600">
                  Reason / Condition
                </th>
                <th className="p-4 text-sm font-semibold text-slate-600">
                  ICD-10
                </th>
                <th className="p-4 text-sm font-semibold text-slate-600">
                  Sync Status
                </th>
                <th className="p-4 text-sm font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr
                  key={item.id}
                  className="border-b last:border-0 hover:bg-slate-50"
                >
                  <td className="p-4 text-sm text-slate-600">{item.date}</td>
                  <td className="p-4 text-sm font-medium text-slate-800">
                    {item.patientName}
                  </td>
                  <td className="p-4 text-sm text-slate-600 max-w-[200px] truncate">
                    {item.reason}
                  </td>
                  <td className="p-4 text-sm text-slate-500 font-mono">
                    {item.icdCode || "—"}
                  </td>
                  <td className="p-4">
                    {item.fhirSynced ? (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold flex items-center w-max gap-1">
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          ></path>
                        </svg>
                        Synced
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full font-bold flex items-center w-max gap-1">
                        Pending Sync
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    {!item.fhirSynced ? (
                      <button
                        onClick={() => handleSync(item)}
                        disabled={syncingId === item.id}
                        className="text-teal-600 hover:text-teal-800 text-sm font-medium border border-teal-600 rounded px-2 py-1 hover:bg-teal-50 transition-colors disabled:opacity-50"
                      >
                        {syncingId === item.id ? "Syncing…" : "Sync to EMR"}
                      </button>
                    ) : (
                      <button
                        className="text-slate-400 text-sm font-medium cursor-not-allowed border border-slate-300 rounded px-2 py-1"
                        disabled
                      >
                        Synced
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
