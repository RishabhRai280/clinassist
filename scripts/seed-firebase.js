/**
 * ClinAssist Firebase Seed Script
 * 
 * Creates 3 sample users (patient, doctor, admin) in Firebase Auth + Firestore.
 * 
 * Usage: node scripts/seed-firebase.js
 * 
 * This uses the Firebase client SDK (not Admin), so it signs in via
 * createUserWithEmailAndPassword. If a user already exists in Auth but
 * their Firestore doc is missing, it signs in and recreates the doc.
 */

const { initializeApp } = require("firebase/app");
const {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} = require("firebase/auth");
const { getFirestore, doc, setDoc, getDoc } = require("firebase/firestore");

// Firebase config (same as .env)
const firebaseConfig = {
  apiKey: "AIzaSyBg0Wzzidgz94zHkQ3CbFbMG36mwEylpaU",
  authDomain: "cavista-5ebab.firebaseapp.com",
  projectId: "cavista-5ebab",
  storageBucket: "cavista-5ebab.firebasestorage.app",
  messagingSenderId: "473372081761",
  appId: "1:473372081761:web:69ee1e64ab52001668b420",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ──────────────────────────────────────────────
// Sample Users
// ──────────────────────────────────────────────

const SAMPLE_USERS = [
  {
    email: "patient@cavista.com",
    password: "patient123",
    profile: {
      name: "Ranjeet Choudhary",
      email: "patient@cavista.com",
      phone: "+91-9370434363",
      countryCode: "+91",
      role: "patient",
      createdAt: new Date().toISOString(),
      authProvider: "email",
      age: 28,
      bloodGroup: "O+",
      healthScore: 82,
      primaryDoctor: "Dr. Sakshi Deshmukh",
      totalVisits: 12,
      lastVisitDate: "2026-01-20",
      nextVisitDate: "2026-02-24",
      vitals: [
        { name: "Blood Pressure", value: "120/80", unit: "mmHg", status: "normal", trend: "stable", icon: "Activity" },
        { name: "Heart Rate", value: "72", unit: "BPM", status: "normal", trend: "down", icon: "Heart" },
        { name: "SpO2", value: "98", unit: "%", status: "normal", trend: "stable", icon: "Droplets" },
        { name: "Temp", value: "98.4", unit: "°F", status: "normal", trend: "stable", icon: "Thermometer" },
      ],
      insights: [
        { id: "1", title: "Sugar Level Alert", description: "Your fasting blood sugar is slightly elevated compared to last week.", type: "warning" },
        { id: "2", title: "Great Recovery", description: "Your heart rate variability shows improved cardiovascular health.", type: "success" },
        { id: "3", title: "Annual Checkup", description: "You are due for your dermatology screening next month.", type: "info" },
      ],
      recentRecords: [
        { id: "REC-001", type: "Annual Physical", date: "2026-01-15", doctor: "Dr. Sakshi Deshmukh", institution: "Cavista Health Center", summary: "All vitals normal. Recommended vitamin D supplements.", status: "completed" },
        { id: "REC-002", type: "Cardiology Consultation", date: "2025-11-20", doctor: "Dr. Rishabh Rai", institution: "Heart Care Center", summary: "Stress test results within normal range.", status: "completed" },
      ],
      appointments: [
        { id: 1, doctor: "Dr. Sakshi Deshmukh", specialty: "General Physician", date: "Feb 24, 2026", time: "10:00 AM", reason: "Annual Health Checkup", type: "In-person", status: "Confirmed" },
        { id: 2, doctor: "Dr. Rishabh Rai", specialty: "Cardiologist", date: "Mar 02, 2026", time: "02:30 PM", reason: "Follow-up Consultation", type: "Telehealth", status: "Pending" },
      ],
      pastAppointments: [
        { id: 3, doctor: "Dr. Sakshi Deshmukh", specialty: "General Physician", date: "Jan 10, 2026", time: "09:15 AM", reason: "Flu Symptoms", type: "In-person", status: "Completed", summary: "Patient presented with flu symptoms. Prescribed Amoxicillin 250mg twice daily for 5 days. Follow-up if symptoms worsen." },
        { id: 4, doctor: "Dr. Pratik Bhopi", specialty: "Dermatologist", date: "Dec 15, 2025", time: "11:45 AM", reason: "Routine Screening", type: "In-person", status: "Completed", summary: "Annual wellness exam completed. All vitals within normal range. Cholesterol slightly elevated — dietary changes recommended." },
      ],
      documents: [
        { id: "DOC-001", name: "Annual Physical Report", icdCodes: ["Z00.00"], date: "Jan 15, 2026", doctor: "Dr. Sakshi Deshmukh", type: "Clinical Report", size: "2.4 MB" },
        { id: "DOC-002", name: "Cardiology Clearance", icdCodes: ["I10", "R00.0"], date: "Nov 28, 2025", doctor: "Dr. Rishabh Rai", type: "Specialist Report", size: "1.8 MB" },
        { id: "DOC-003", name: "Blood Work Results", icdCodes: ["R79.89"], date: "Nov 10, 2025", doctor: "Dr. Sakshi Deshmukh", type: "Lab Report", size: "456 KB" },
        { id: "DOC-004", name: "X-Ray Chest PA", icdCodes: ["R05.9"], date: "Oct 22, 2025", doctor: "Dr. Pratik Bhopi", type: "Imaging", size: "5.1 MB" },
      ],
      labResults: [
        { name: "HbA1c", value: "5.7%", status: "Normal" },
        { name: "Cholesterol", value: "210 mg/dL", status: "Borderline" },
        { name: "TSH", value: "2.1 mIU/L", status: "Normal" },
      ],
      carePlan: {
        planId: "CP-2026-082",
        lastUpdate: "2026-01-20",
        physicianSummary: "Based on your recent visit, we identified a mild viral infection. Your vitals are stable, and clinical signs are positive. The focus for the next 48 hours is strict hydration and rest. We expect a full recovery by early next week if instructions are followed.",
        medications: [
          { id: 1, name: "Amoxicillin", dose: "250mg", instructions: "Take 1 capsule twice daily with food.", frequency: "BID", category: "Antibiotic" },
          { id: 2, name: "Acetaminophen (Tylenol)", dose: "500mg", instructions: "Take 1 tablet every 6 hours as needed for body aches.", frequency: "Q6H", category: "Pain Relief" },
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
        emergencyNote: "If your fever exceeds 101°F, please contact our emergency triage line immediately.",
      },
    },
  },
  {
    email: "doctor@cavista.com",
    password: "doctor123",
    profile: {
      name: "Dr. Sakshi Deshmukh",
      email: "doctor@cavista.com",
      phone: "+91-8329301151",
      countryCode: "+91",
      role: "doctor",
      createdAt: new Date().toISOString(),
      specialty: "Cardiologist",
      licenseNumber: "MH-2024-98765",
      hospital: "ClinAssist General Hospital",
      experience: "12 years",
      stats: {
        activePatients: 124,
        consultationsToday: 8,
        appointmentsPending: 5,
        avgTriageTime: "12m",
      },
    },
  },
  {
    email: "admin@cavista.com",
    password: "admin123",
    profile: {
      name: "System Admin",
      email: "admin@cavista.com",
      phone: "+91-9876543212",
      countryCode: "+91",
      role: "admin",
      createdAt: new Date().toISOString(),
      department: "IT Administration",
      accessLevel: "super-admin",
    },
  },
];

// ──────────────────────────────────────────────
// Seed Logic
// ──────────────────────────────────────────────

async function seedUser(userData) {
  const { email, password, profile } = userData;

  try {
    let uid;

    // Try to create the user in Firebase Auth
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      uid = cred.user.uid;
      console.log(`  ✅ Created Auth user: ${email} (${uid})`);
    } catch (authError) {
      if (authError.code === "auth/email-already-in-use") {
        // User exists in Auth — sign in to get their UID
        console.log(`  ⚠️  Auth user already exists: ${email} — signing in to get UID...`);
        const cred = await signInWithEmailAndPassword(auth, email, password);
        uid = cred.user.uid;
        console.log(`  ✅ Signed in as: ${email} (${uid})`);
      } else {
        throw authError;
      }
    }

    // Now check/create the Firestore document
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      console.log(`  ⚠️  Firestore doc already exists for ${email} — overwriting...`);
    }

    await setDoc(docRef, profile);
    console.log(`  ✅ Firestore doc written for: ${email} (role: ${profile.role})`);

    // Sign out so the next user can be created
    await signOut(auth);
    return { success: true, email, uid };
  } catch (error) {
    console.error(`  ❌ Failed to seed ${email}:`, error.message);
    // Try to sign out in case we're stuck in a session
    try { await signOut(auth); } catch {}
    return { success: false, email, error: error.message };
  }
}

async function main() {
  console.log("╔══════════════════════════════════════════╗");
  console.log("║     ClinAssist Firebase Seed Script         ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log("");

  const results = [];

  for (const userData of SAMPLE_USERS) {
    console.log(`\n📌 Seeding: ${userData.email} (${userData.profile.role})`);
    const result = await seedUser(userData);
    results.push(result);
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("📊 SEED RESULTS:");
  console.log("═══════════════════════════════════════════");
  
  results.forEach((r) => {
    const icon = r.success ? "✅" : "❌";
    console.log(`  ${icon} ${r.email} ${r.success ? `(UID: ${r.uid})` : `— Error: ${r.error}`}`);
  });

  const successCount = results.filter((r) => r.success).length;
  console.log(`\n  Total: ${successCount}/${results.length} users seeded successfully.`);

  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║  LOGIN CREDENTIALS                       ║");
  console.log("╠══════════════════════════════════════════╣");
  console.log("║  Patient:  patient@cavista.com / patient123  ║");
  console.log("║  Doctor:   doctor@cavista.com  / doctor123   ║");
  console.log("║  Admin:    admin@cavista.com   / admin123    ║");
  console.log("╚══════════════════════════════════════════╝");
  
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
