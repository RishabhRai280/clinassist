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

export interface PatientData {
    id: string;
    name: string;
    age: number;
    bloodGroup: string;
    healthScore: number;
    vitals: Vital[];
    insights: AIInsight[];
    recentRecords: MedicalRecord[];
}
