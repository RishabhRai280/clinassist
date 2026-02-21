// ─── Consultation & AI Report Types ───────────────────────────────

export interface ConsultationPatient {
  id: string;
  name: string;
  age: number;
  condition: string;
  status: "Stable" | "Follow-up" | "Critical";
  lastVisit: string;
  bloodGroup?: string;
  allergies?: string[];
  currentMedications?: string[];
  email: string;
}

/** Centralized patient map — single source of truth for all doctor pages */
export const PATIENT_MAP: Record<string, ConsultationPatient> = {
  "101": {
    id: "101",
    name: "Sakshi Deshmukh",
    age: 45,
    condition: "Hypertension",
    status: "Stable",
    lastVisit: "2025-12-10",
    bloodGroup: "B+",
    allergies: ["Penicillin"],
    currentMedications: ["Lisinopril 10mg", "Aspirin 81mg"],
    email: "sakshi@example.com",
  },
  "102": {
    id: "102",
    name: "Pratik Bhopi",
    age: 34,
    condition: "Asthma",
    status: "Follow-up",
    lastVisit: "2026-01-05",
    bloodGroup: "A+",
    allergies: ["Dust", "Pollen"],
    currentMedications: ["Albuterol inhaler", "Montelukast 10mg"],
    email: "[EMAIL_ADDRESS]",
  },
  "103": {
    id: "103",
    name: "Rishabh Rai",
    age: 29,
    condition: "Anxiety",
    status: "Critical",
    lastVisit: "2026-01-20",
    bloodGroup: "O+",
    allergies: [],
    currentMedications: ["Sertraline 50mg"],
    email: "rairishabh281@gmail.com",
  },
  "104": {
    id: "104",
    name: "Ranjeet Choudhary",
    age: 52,
    condition: "Type 2 Diabetes",
    status: "Stable",
    lastVisit: "2026-02-01",
    bloodGroup: "AB+",
    allergies: ["Sulfa drugs"],
    currentMedications: ["Metformin 500mg", "Glipizide 5mg"],
    email: "[EMAIL_ADDRESS]",
  },
  // Appointment-specific IDs that map to same patients
  "501": {
    id: "501",
    name: "Sakshi Deshmukh",
    age: 45,
    condition: "Hypertension",
    status: "Stable",
    lastVisit: "2025-12-10",
    bloodGroup: "B+",
    allergies: ["Penicillin"],
    currentMedications: ["Lisinopril 10mg", "Aspirin 81mg"],
    email: "[EMAIL_ADDRESS]",
  },
  "502": {
    id: "502",
    name: "Pratik Bhopi",
    age: 34,
    condition: "Asthma",
    status: "Follow-up",
    lastVisit: "2026-01-05",
    bloodGroup: "A+",
    allergies: ["Dust", "Pollen"],
    currentMedications: ["Albuterol inhaler", "Montelukast 10mg"],
    email: "[EMAIL_ADDRESS]",
  },
  "503": {
    id: "503",
    name: "Rishabh Rai",
    age: 29,
    condition: "Anxiety",
    status: "Critical",
    lastVisit: "2026-01-20",
    bloodGroup: "O+",
    allergies: [],
    currentMedications: ["Sertraline 50mg"],
    email: "rairishabh281@gmail.com",
  },
};

export function getPatient(id: string): ConsultationPatient {
  return (
    PATIENT_MAP[id] || {
      id,
      name: "Unknown Patient",
      age: 0,
      condition: "N/A",
      status: "Stable" as const,
      lastVisit: "N/A",
    }
  );
}

// ─── Speech Recognition Types ────────────────────────────────────

export interface SpeechState {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
}

// ─── AI Report Types ─────────────────────────────────────────────

export interface ICDCode {
  code: string;
  description: string;
  category: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
}

export interface VitalSign {
  name: string;
  value: string;
  unit: string;
  status: "normal" | "caution" | "critical";
}

export interface SOAPNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

/** Doctor report — full clinical detail */
export interface DoctorReport {
  patientName: string;
  patientAge: number;
  dateOfVisit: string;
  chiefComplaint: string;
  historyOfPresentIllness: string;
  soap: SOAPNote;
  vitalsExtracted: VitalSign[];
  symptomsIdentified: string[];
  diagnoses: Array<{
    condition: string;
    confidence: "High" | "Medium" | "Low";
    icdCode: ICDCode & { isValidated?: boolean };
    suggestedTreatments?: string[];
    supportiveCare?: string[];
    recommendedLabOrders?: string[];
  }>;
  medications: Medication[];
  labOrdersSuggested: string[];
  followUpRecommendation: string;
  riskFlags: string[];
  hipaaComplianceNotes: string;
}

/** Patient report — layman-friendly summary */
export interface PatientReport {
  greeting: string;
  whatWeFound: string;
  diagnosisSimple: string;
  medicationsPrescribed: Array<{
    name: string;
    whatItDoes: string;
    howToTake: string;
  }>;
  lifestyleTips: string[];
  whenToWorry: string[];
  nextSteps: string;
  followUpDate: string;
}

export interface AIReports {
  doctorReport: DoctorReport;
  patientReport: PatientReport;
  rawTranscript: string;
  generatedAt: string;
}
