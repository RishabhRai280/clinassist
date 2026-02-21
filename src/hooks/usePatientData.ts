import { PatientData } from '@/types/medical';

export const usePatientData = (): PatientData => {
    return {
        id: 'PT-12345',
        name: 'Ranjeet Choudhary',
        age: 45,
        bloodGroup: 'O+',
        healthScore: 82,
        vitals: [
            { name: 'Blood Pressure', value: '120/80', unit: 'mmHg', status: 'normal', trend: 'stable', icon: 'Activity' },
            { name: 'Heart Rate', value: '72', unit: 'BPM', status: 'normal', trend: 'down', icon: 'Heart' },
            { name: 'SpO2', value: '98', unit: '%', status: 'normal', trend: 'stable', icon: 'Droplets' },
            { name: 'Temp', value: '98.4', unit: '°F', status: 'normal', trend: 'stable', icon: 'Thermometer' }
        ],
        insights: [
            { id: '1', title: 'Sugar Level Alert', description: 'Your fasting blood sugar is slightly elevated compared to last week.', type: 'warning' },
            { id: '2', title: 'Great Recovery', description: 'Your heart rate variability shows improved cardiovascular health.', type: 'success' },
            { id: '3', title: 'Annual Checkup', description: 'You are due for your dermatology screening next month.', type: 'info' },
        ],
        recentRecords: [
            { id: 'REC-001', type: 'Annual Physical', date: '2024-01-15', doctor: 'Dr. Sakshi Deshmukh', institution: 'General Hospital', summary: 'All vitals normal. Recommended vitamin D supplements.', status: 'completed' },
            { id: 'REC-002', type: 'Cardiology Consultation', date: '2023-11-20', doctor: 'Dr. Rishabh Rai', institution: 'Heart Care Center', summary: 'Stress test results within normal range.', status: 'completed' },
            { id: 'REC-003', type: 'Blood Panel', date: '2023-10-05', doctor: 'Dr. Sakshi Deshmukh', institution: 'Quest Diagnostics', summary: 'Full lipid profile completed.', status: 'completed' },
        ]

    };
};
