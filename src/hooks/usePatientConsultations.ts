"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

export interface ConsultationDocument {
  name: string;
  date: string;
  type: string;
  provider: string;
  size: string;
  consultationId: string;
  diagnoses: string[];
  icdCodes: Array<{
    code: string;
    description: string;
    isValidated: boolean;
  }>;
  medications: string[];
  followUp: string;
  patientSummary: string;
}

interface PatientConsultationData {
  patientId: string;
  patientName: string;
  documents: ConsultationDocument[];
  lastUpdated: unknown;
}

/**
 * Hook to listen for consultation records pushed by the doctor
 * after completing a consultation. Reads from `patient-consultations/{patientId}`.
 */
export function usePatientConsultations(patientId: string | null) {
  const [data, setData] = useState<PatientConsultationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) {
      setLoading(false);
      return;
    }

    const docRef = doc(db, "patient-consultations", patientId);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setData(snapshot.data() as PatientConsultationData);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error("[usePatientConsultations] Error:", err);
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [patientId]);

  return { data, loading, error };
}
