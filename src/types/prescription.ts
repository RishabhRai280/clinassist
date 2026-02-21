// Prescription Calendar & Follow-up Email Types

export type DoseStatus = "UPCOMING" | "TAKEN" | "MISSED" | "SKIPPED";

export type FollowUpStatus =
  | "PENDING"
  | "SENT"
  | "REMINDER_SENT"
  | "RESPONDED"
  | "NO_RESPONSE"
  | "EMAIL_FAILED";

export type FollowUpResponse = "FEELING_BETTER" | "NEEDS_REVISIT";

export interface PrescriptionDose {
  id: string;
  prescriptionId: string;
  scheduledAt: string; // ISO date
  status: DoseStatus;
  takenAt?: string; // ISO date, null if not taken
}

export interface Prescription {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  doctor: string;
  status: "Active" | "Completed" | "Cancelled";
  refillsLeft: number;
  nextDose: number; // minutes until next dose
  isOngoing: boolean;
  totalDoses: number;
  dosesTaken: number;
  adherenceRate: number;
  doses: PrescriptionDose[];
}

export interface CalendarDayData {
  date: Date;
  doses: PrescriptionDose[];
  allTaken: boolean;
  anyMissed: boolean;
  hasDoses: boolean;
  isFuture: boolean;
  isToday: boolean;
  medications: string[]; // names of meds starting on this day
}

export interface FollowUpEmail {
  id: string;
  patientId: string;
  patientName: string;
  prescriptions: Prescription[];
  token: string;
  tokenExpiresAt: string;
  triggerDate: string;
  sentAt?: string;
  reminderSentAt?: string;
  status: FollowUpStatus;
  response?: FollowUpResponse;
  respondedAt?: string;
}

export interface DoctorPrescriptionView {
  id: string;
  patientName: string;
  patientId: string;
  medication: string;
  dosage: string;
  courseDuration: string;
  status: "Active" | "Completed" | "Missed Doses";
  adherence: number; // percentage
  followUpResponse:
    | "Feeling Better"
    | "Needs Revisit"
    | "Pending"
    | "Not Yet Sent";
  dosesTaken: number;
  totalDoses: number;
}
