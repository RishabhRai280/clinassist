"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  UserCredential,
  onAuthStateChanged,
  signOut,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, googleProvider, db } from "@/lib/firebase";
import { logLogout } from "@/lib/audit";

export interface UserProfile {
  role: "doctor" | "patient" | "admin";
  name: string;
  email: string;
  phone?: string;
  specialty?: string;
  licenseNumber?: string;
  hospital?: string;
  experience?: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<UserCredential>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  signInWithGoogle: async () => {
    throw new Error("AuthProvider not mounted");
  },
  logOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          // Fetch the user's custom profile from Firestore to get their role
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          } else {
            // Fallback or missing doc logic
            setUserProfile(null);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const logOut = async () => {
    if (user && userProfile) {
      logLogout(user.uid, userProfile.name, userProfile.role);
    }
    await signOut(auth);
  };

  const signInWithGoogle = async (): Promise<UserCredential> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;

      // Check if Firestore profile exists; if not, create one
      const docRef = doc(db, "users", googleUser.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        // First-time Google sign-in: create a patient profile by default
        const newProfile: UserProfile = {
          role: "patient",
          name: googleUser.displayName || "Google User",
          email: googleUser.email || "",
          phone: googleUser.phoneNumber || "",
        };
        await setDoc(docRef, {
          ...newProfile,
          createdAt: new Date().toISOString(),
          authProvider: "google",
          // ── Complete patient data seeded on first sign-in ──
          age: 30,
          bloodGroup: "O+",
          healthScore: 82,
          primaryDoctor: "Dr. Sakshi Deshmukh",
          totalVisits: 12,
          lastVisitDate: "2026-01-20",
          nextVisitDate: "2026-02-24",
          vitals: [
            {
              name: "Blood Pressure",
              value: "120/80",
              unit: "mmHg",
              status: "normal",
              trend: "stable",
              icon: "Activity",
            },
            {
              name: "Heart Rate",
              value: "72",
              unit: "BPM",
              status: "normal",
              trend: "down",
              icon: "Heart",
            },
            {
              name: "SpO2",
              value: "98",
              unit: "%",
              status: "normal",
              trend: "stable",
              icon: "Droplets",
            },
            {
              name: "Temp",
              value: "98.4",
              unit: "°F",
              status: "normal",
              trend: "stable",
              icon: "Thermometer",
            },
          ],
          insights: [
            {
              id: "1",
              title: "Sugar Level Alert",
              description:
                "Your fasting blood sugar is slightly elevated compared to last week.",
              type: "warning",
            },
            {
              id: "2",
              title: "Great Recovery",
              description:
                "Your heart rate variability shows improved cardiovascular health.",
              type: "success",
            },
            {
              id: "3",
              title: "Annual Checkup",
              description:
                "You are due for your dermatology screening next month.",
              type: "info",
            },
          ],
          recentRecords: [
            {
              id: "REC-001",
              type: "Annual Physical",
              date: "2026-01-15",
              doctor: "Dr. Sakshi Deshmukh",
              institution: "Cavista Health Center",
              summary: "All vitals normal. Recommended vitamin D supplements.",
              status: "completed",
            },
            {
              id: "REC-002",
              type: "Cardiology Consultation",
              date: "2025-11-20",
              doctor: "Dr. Rishabh Rai",
              institution: "Heart Care Center",
              summary: "Stress test results within normal range.",
              status: "completed",
            },
          ],
          appointments: [
            {
              id: 1,
              doctor: "Dr. Sakshi Deshmukh",
              specialty: "General Physician",
              date: "Feb 24, 2026",
              time: "10:00 AM",
              reason: "Annual Health Checkup",
              type: "In-person",
              status: "Confirmed",
            },
            {
              id: 2,
              doctor: "Dr. Rishabh Rai",
              specialty: "Cardiologist",
              date: "Mar 02, 2026",
              time: "02:30 PM",
              reason: "Follow-up Consultation",
              type: "Telehealth",
              status: "Pending",
            },
          ],
          pastAppointments: [
            {
              id: 3,
              doctor: "Dr. Sakshi Deshmukh",
              specialty: "General Physician",
              date: "Jan 10, 2026",
              time: "09:15 AM",
              reason: "Flu Symptoms",
              type: "In-person",
              status: "Completed",
              summary:
                "Patient presented with flu symptoms. Prescribed Amoxicillin 250mg twice daily for 5 days. Follow-up if symptoms worsen.",
            },
            {
              id: 4,
              doctor: "Dr. Pratik Bhopi",
              specialty: "Dermatologist",
              date: "Dec 15, 2025",
              time: "11:45 AM",
              reason: "Routine Screening",
              type: "In-person",
              status: "Completed",
              summary:
                "Annual wellness exam completed. All vitals within normal range. Cholesterol slightly elevated — dietary changes recommended.",
            },
          ],
          documents: [
            {
              id: "DOC-001",
              name: "Annual Physical Report",
              icdCodes: ["Z00.00"],
              date: "Jan 15, 2026",
              doctor: "Dr. Sakshi Deshmukh",
              type: "Clinical Report",
              size: "2.4 MB",
            },
            {
              id: "DOC-002",
              name: "Cardiology Clearance",
              icdCodes: ["I10", "R00.0"],
              date: "Nov 28, 2025",
              doctor: "Dr. Rishabh Rai",
              type: "Specialist Report",
              size: "1.8 MB",
            },
            {
              id: "DOC-003",
              name: "Blood Work Results",
              icdCodes: ["R79.89"],
              date: "Nov 10, 2025",
              doctor: "Dr. Sakshi Deshmukh",
              type: "Lab Report",
              size: "456 KB",
            },
            {
              id: "DOC-004",
              name: "X-Ray Chest PA",
              icdCodes: ["R05.9"],
              date: "Oct 22, 2025",
              doctor: "Dr. Pratik Bhopi",
              type: "Imaging",
              size: "5.1 MB",
            },
          ],
          labResults: [
            { name: "HbA1c", value: "5.7%", status: "Normal" },
            { name: "Cholesterol", value: "210 mg/dL", status: "Borderline" },
            { name: "TSH", value: "2.1 mIU/L", status: "Normal" },
          ],
          carePlan: {
            planId: "CP-2026-082",
            lastUpdate: "2026-01-20",
            physicianSummary:
              "Based on your recent visit, we identified a mild viral infection. Your vitals are stable, and clinical signs are positive. The focus for the next 48 hours is strict hydration and rest. We expect a full recovery by early next week if instructions are followed.",
            medications: [
              {
                id: 1,
                name: "Amoxicillin",
                dose: "250mg",
                instructions: "Take 1 capsule twice daily with food.",
                frequency: "BID",
                category: "Antibiotic",
              },
              {
                id: 2,
                name: "Acetaminophen (Tylenol)",
                dose: "500mg",
                instructions:
                  "Take 1 tablet every 6 hours as needed for body aches.",
                frequency: "Q6H",
                category: "Pain Relief",
              },
            ],
            recoveryProgress: [
              { label: "Hydration", value: 60, color: "blue" },
              { label: "Rest Cycle", value: 85, color: "purple" },
            ],
            actionSteps: [
              "Drink 8-10 glasses of water daily",
              "Complete bed rest for 48 hours",
              "Monitor temperature every 4 hours",
            ],
            emergencyNote:
              "If your fever exceeds 101°F, please contact our emergency triage line immediately.",
          },
        });
        setUserProfile(newProfile);
      } else {
        setUserProfile(docSnap.data() as UserProfile);
      }

      return result;
    } catch (error) {
      console.error("Error signing in with Google", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, userProfile, loading, signInWithGoogle, logOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
