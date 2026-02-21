import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/context/AuthContext";

export interface Doctor extends UserProfile {
    id: string;
}

export const useDoctors = () => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchDoctors = async () => {
            try {
                const usersRef = collection(db, "users");
                const q = query(usersRef, where("role", "==", "doctor"));
                const querySnapshot = await getDocs(q);

                const docsData: Doctor[] = [];
                querySnapshot.forEach((doc) => {
                    docsData.push({ id: doc.id, ...doc.data() } as Doctor);
                });

                if (isMounted) {
                    setDoctors(docsData);
                    setLoading(false);
                }
            } catch (err) {
                console.error("Error fetching doctors:", err);
                if (isMounted) {
                    setError("Failed to fetch available doctors.");
                    setLoading(false);
                }
            }
        };

        fetchDoctors();

        return () => {
            isMounted = false;
        };
    }, []);

    return { doctors, loading, error };
};
