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

export interface UserProfile {
  role: "doctor" | "patient" | "admin";
  name: string;
  email: string;
  phone?: string;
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
          // Inject default patient data
          age: 30,
          bloodGroup: "O+",
          healthScore: 82,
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
              date: "2024-01-15",
              doctor: "Dr. Sakshi Deshmukh",
              institution: "General Hospital",
              summary: "All vitals normal. Recommended vitamin D supplements.",
              status: "completed",
            },
            {
              id: "REC-002",
              type: "Cardiology Consultation",
              date: "2023-11-20",
              doctor: "Dr. Rishabh Rai",
              institution: "Heart Care Center",
              summary: "Stress test results within normal range.",
              status: "completed",
            },
          ],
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

  const logOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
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
