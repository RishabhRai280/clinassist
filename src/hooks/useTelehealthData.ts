import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface TelehealthPatientData {
    patientName: string;
    patientId: string;
    doctorName: string;
    doctorId: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
    vitals: Array<{ name: string; value: string; unit: string; status: string }>;
    conditions: Array<{ code: string; name: string; description: string }>;
    medications: Array<{ name: string; dose: string; frequency: string }>;
    allergies: string[];
}

/**
 * Fetches the appointment from Firestore by roomId (= appointment doc ID),
 * then fetches the patient's profile to get real vitals, conditions, etc.
 */
export const useTelehealthData = (roomId: string) => {
    const [data, setData] = useState<TelehealthPatientData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!roomId) return;

        const fetchData = async () => {
            try {
                // 1. Get the appointment document
                const appointmentRef = doc(db, "appointments", roomId);
                const appointmentSnap = await getDoc(appointmentRef);

                if (!appointmentSnap.exists()) {
                    setError("Appointment not found");
                    setLoading(false);
                    return;
                }

                const appointment = appointmentSnap.data();
                const patientId = appointment.patientId;
                const doctorId = appointment.doctorId;

                // 2. Get patient profile from Firestore
                let vitals: TelehealthPatientData["vitals"] = [];
                let conditions: TelehealthPatientData["conditions"] = [];
                let medications: TelehealthPatientData["medications"] = [];
                let allergies: string[] = [];
                let patientName = appointment.patientName || "Patient";

                if (patientId) {
                    const patientRef = doc(db, "users", patientId);
                    const patientSnap = await getDoc(patientRef);

                    if (patientSnap.exists()) {
                        const patientData = patientSnap.data();
                        patientName = patientData.name || patientName;

                        // Extract vitals from patient profile
                        if (patientData.vitals && Array.isArray(patientData.vitals)) {
                            vitals = patientData.vitals.map((v: any) => ({
                                name: v.name,
                                value: v.value,
                                unit: v.unit || "",
                                status: v.status || "normal",
                            }));
                        }

                        // Extract conditions (from documents ICD codes or care plan)
                        if (patientData.documents && Array.isArray(patientData.documents)) {
                            const icdSet = new Set<string>();
                            patientData.documents.forEach((d: any) => {
                                if (d.icdCodes && Array.isArray(d.icdCodes)) {
                                    d.icdCodes.forEach((code: string) => icdSet.add(code));
                                }
                            });
                            conditions = Array.from(icdSet).map((code) => ({
                                code,
                                name: getIcdName(code),
                                description: getIcdDescription(code),
                            }));
                        }

                        // Extract medications from care plan
                        if (patientData.carePlan?.medications) {
                            medications = patientData.carePlan.medications.map((m: any) => ({
                                name: m.name,
                                dose: m.dose,
                                frequency: m.frequency,
                            }));
                        }

                        // Extract allergies
                        if (patientData.allergies && Array.isArray(patientData.allergies)) {
                            allergies = patientData.allergies;
                        }
                    }
                }

                // 3. Get doctor name
                let doctorName = appointment.doctor || "Doctor";
                if (doctorId) {
                    const doctorRef = doc(db, "users", doctorId);
                    const doctorSnap = await getDoc(doctorRef);
                    if (doctorSnap.exists()) {
                        doctorName = doctorSnap.data().name || doctorName;
                    }
                }

                setData({
                    patientName,
                    patientId: patientId || "",
                    doctorName,
                    doctorId: doctorId || "",
                    appointmentDate: appointment.date || "",
                    appointmentTime: appointment.time || "",
                    reason: appointment.reason || "",
                    vitals,
                    conditions,
                    medications,
                    allergies,
                });
            } catch (err) {
                console.error("Error fetching telehealth data:", err);
                setError("Failed to load patient data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [roomId]);

    return { data, loading, error };
};

// ICD-10 code lookup (common codes for demo)
function getIcdName(code: string): string {
    const lookup: Record<string, string> = {
        "Z00.00": "General Exam",
        "I10": "Hypertension",
        "R00.0": "Tachycardia",
        "E11.9": "Type 2 Diabetes",
        "J06.9": "Upper Respiratory Infection",
        "M54.5": "Low Back Pain",
        "F41.1": "Generalized Anxiety",
        "E78.5": "Hyperlipidemia",
        "J45.909": "Asthma",
        "K21.0": "GERD",
    };
    return lookup[code] || code;
}

function getIcdDescription(code: string): string {
    const lookup: Record<string, string> = {
        "Z00.00": "Encounter for general adult medical examination without abnormal findings",
        "I10": "Essential (primary) hypertension",
        "R00.0": "Tachycardia, unspecified",
        "E11.9": "Type 2 diabetes mellitus without complications",
        "J06.9": "Acute upper respiratory infection, unspecified",
        "M54.5": "Low back pain, unspecified",
        "F41.1": "Generalized anxiety disorder",
        "E78.5": "Dyslipidemia, unspecified",
        "J45.909": "Unspecified asthma, uncomplicated",
        "K21.0": "Gastro-esophageal reflux disease with esophagitis",
    };
    return lookup[code] || `ICD-10: ${code}`;
}
