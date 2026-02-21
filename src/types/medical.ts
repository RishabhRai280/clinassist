export interface Vital {
    name: string;
    value: string;
    unit: string;
    status: 'normal' | 'caution' | 'critical';
    trend: 'up' | 'down' | 'stable';
    icon: string;
}

export interface MedicalRecord {
    id: string;
    type: string;
    date: string;
    doctor: string;
    institution: string;
    summary: string;
    status: 'completed' | 'pending' | 'draft';
}

export interface AIInsight {
    id: string;
    title: string;
    description: string;
    type: 'warning' | 'info' | 'success';
}

export interface Appointment {
    id: number | string;
    patientId?: string;
    patientName?: string;
    doctorId?: string;
    doctor: string;
    specialty: string;
    date: string;
    time: string;
    reason: string;
    type: 'In-person' | 'Telehealth';
    status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled' | 'In Progress' | 'Waiting';
    priority?: 'High' | 'Medium' | 'Low';
    summary?: string;
}

export interface ClinicalDocument {
    id: string;
    name: string;
    icdCodes: string[];
    date: string;
    doctor: string;
    type: string;
    size: string;
}

export interface Medication {
    id: number;
    name: string;
    dose: string;
    instructions: string;
    frequency: string;
    category: string;
}

export interface CarePlan {
    planId: string;
    lastUpdate: string;
    physicianSummary: string;
    medications: Medication[];
    recoveryProgress: { label: string; value: number; color: string }[];
    actionSteps: string[];
    emergencyNote: string;
}

export interface LabResult {
    name: string;
    value: string;
    status: 'Normal' | 'Borderline' | 'Critical';
}

export interface PatientData {
    id: string;
    name: string;
    age: number;
    bloodGroup: string;
    healthScore: number;
    phone?: string;
    email?: string;
    vitals: Vital[];
    insights: AIInsight[];
    recentRecords: MedicalRecord[];
    appointments?: Appointment[];
    pastAppointments?: Appointment[];
    documents?: ClinicalDocument[];
    carePlan?: CarePlan;
    labResults?: LabResult[];
    primaryDoctor?: string;
    totalVisits?: number;
    lastVisitDate?: string;
    nextVisitDate?: string;
}
