/**
 * CAVISTA Firebase Seed Script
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
      phone: "+91-9876543210",
      role: "patient",
      createdAt: new Date().toISOString(),
      age: 28,
      bloodGroup: "O+",
      healthScore: 82,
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
        { id: "REC-001", type: "Annual Physical", date: "2024-01-15", doctor: "Dr. Sakshi Deshmukh", institution: "General Hospital", summary: "All vitals normal. Recommended vitamin D supplements.", status: "completed" },
        { id: "REC-002", type: "Cardiology Consultation", date: "2023-11-20", doctor: "Dr. Rishabh Rai", institution: "Heart Care Center", summary: "Stress test results within normal range.", status: "completed" },
        { id: "REC-003", type: "Blood Panel", date: "2023-10-05", doctor: "Dr. Sakshi Deshmukh", institution: "Quest Diagnostics", summary: "Full lipid profile completed.", status: "completed" },
      ],
    },
  },
  {
    email: "doctor@cavista.com",
    password: "doctor123",
    profile: {
      name: "Dr. Sakshi Deshmukh",
      email: "doctor@cavista.com",
      phone: "+91-9876543211",
      role: "doctor",
      createdAt: new Date().toISOString(),
      specialty: "Cardiologist",
      licenseNumber: "MH-2024-98765",
      hospital: "CAVISTA General Hospital",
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
  console.log("║     CAVISTA Firebase Seed Script         ║");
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
