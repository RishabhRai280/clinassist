import { useState, useEffect } from 'react';
import { PatientData } from '@/types/medical';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';

export const usePatientData = () => {
    const { user } = useAuth();
    const [patient, setPatient] = useState<PatientData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            setPatient(null);
            setLoading(false);
            return;
        }

        // Listen to real-time updates on this patient's document
        const patientDocRef = doc(db, 'users', user.uid);
        const unsubscribe = onSnapshot(
            patientDocRef,
            (docSnap) => {
                if (docSnap.exists()) {
                    setPatient({ id: docSnap.id, ...docSnap.data() } as PatientData);
                } else {
                    setError('Patient profile not found.');
                    setPatient(null);
                }
                setLoading(false);
            },
            (err) => {
                console.error("Error fetching patient data:", err);
                setError('Failed to load patient data.');
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user]);

    return { patient, loading, error };
};
