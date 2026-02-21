import { DoctorData } from '@/types/doctor';

export const useDoctorData = (): DoctorData => {
    return {
        id: 'DR-9921',
        name: 'Dr. Sarah Wilson',
        specialty: 'Cardiologist',
        stats: {
            activePatients: 124,
            consultationsToday: 8,
            appointmentsPending: 5,
            avgTriageTime: '12m'
        },
        upcoming: [
            { id: 'APP-101', patientName: 'Alice Walker', time: '09:00 AM', type: 'Emergency', priority: 'High', status: 'Waiting', room: 'Room 201' },
            { id: 'APP-102', patientName: 'Bob Chen', time: '10:30 AM', type: 'Follow-up', priority: 'Low', status: 'Waiting', room: 'Room 105' },
            { id: 'APP-103', patientName: 'Clara Oswald', time: '11:15 AM', type: 'Consultation', priority: 'Medium', status: 'Waiting', room: 'Telehealth' },
        ],
        alerts: [
            {
                id: 'ALT-01',
                patientName: 'David Miller',
                symptom: 'Chest Pain & Shortness of Breath',
                vitals: { bp: '150/95', temp: '98.6', spO2: '92%' },
                urgency: 'Immediate'
            },
            {
                id: 'ALT-02',
                patientName: 'Emma Stone',
                symptom: 'High Fever & Nausea',
                vitals: { bp: '110/70', temp: '102.4', spO2: '98%' },
                urgency: 'Soon'
            }
        ]
    };
};
