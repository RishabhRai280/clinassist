export interface DoctorStats {
    activePatients: number;
    consultationsToday: number;
    appointmentsPending: number;
    avgTriageTime: string;
}

export interface UpcomingAppointment {
    id: string;
    patientName: string;
    time: string;
    type: 'Emergency' | 'Follow-up' | 'Consultation' | 'Routine' | 'Telehealth';
    priority: 'High' | 'Medium' | 'Low';
    status: 'Waiting' | 'In Progress' | 'Completed';
    room?: string;
}

export interface TriageAlert {
    id: string;
    patientName: string;
    symptom: string;
    vitals: {
        bp: string;
        temp: string;
        spO2: string;
    };
    urgency: 'Immediate' | 'Soon' | 'Routine';
}

export interface DoctorData {
    id: string;
    name: string;
    specialty: string;
    stats: DoctorStats;
    upcoming: UpcomingAppointment[];
    alerts: TriageAlert[];
}
