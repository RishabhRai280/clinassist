"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Loader2,
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Shield,
  Activity,
  Stethoscope,
} from "lucide-react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function Register() {
  const router = useRouter();
  const [role, setRole] = useState<"doctor" | "patient">("doctor");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      // 1. Create the user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password,
      );
      const user = userCredential.user;

      // 2. Prepare base user data
      const userData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || "",
        role: role,
        createdAt: new Date().toISOString(),
      };

      // 3. Inject role-specific dummy data so dashboards are populated
      if (role === "patient") {
        userData.age = 45;
        userData.bloodGroup = "O+";
        userData.healthScore = 82;
        userData.vitals = [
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
        ];
        userData.insights = [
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
        ];
        userData.recentRecords = [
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
          {
            id: "REC-003",
            type: "Blood Panel",
            date: "2023-10-05",
            doctor: "Dr. Sakshi Deshmukh",
            institution: "Quest Diagnostics",
            summary: "Full lipid profile completed.",
            status: "completed",
          },
        ];
      } else if (role === "doctor") {
        userData.specialty = "General Medicine";
        userData.licenseNumber =
          "MH-2026-" + Math.floor(10000 + Math.random() * 90000);
        userData.hospital = "ClinAssist General Hospital";
        userData.experience = "5 years";
        userData.stats = {
          activePatients: 42,
          consultationsToday: 3,
          appointmentsPending: 2,
          avgTriageTime: "15m",
        };
      }

      // 4. Save to Firestore using the user's UID
      await setDoc(doc(db, "users", user.uid), userData);

      setSuccess(
        `Account registered securely as ${role === "doctor" ? "Provider" : "Patient"}. Redirecting...`,
      );

      // Redirect after a brief moment so they see success message
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      console.error("Registration Error:", err);
      // Translate Firebase error codes to readable messages
      if (err.code === "auth/email-already-in-use") {
        setError("That email address is already in use.");
      } else if (err.code === "auth/invalid-email") {
        setError("That email address is invalid.");
      } else {
        setError(err.message || "An error occurred during registration.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      {/* Left side - Illustration & Branding */}
      <motion.div
        className="hidden lg:flex w-1/2 relative overflow-hidden flex-col justify-between p-16 text-white bg-slate-900"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-teal-900 to-slate-900" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.05]" />

        {/* Decorative blobs */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px]" />

        <div className="relative z-10">
          <Link
            href="/"
            className="flex items-center gap-3 w-fit hover:opacity-80 transition-opacity"
          >
            <Image
              src="/LOGO.png"
              alt="ClinAssist Logo"
              width={40}
              height={40}
              className="rounded-lg object-contain"
            />
            <span className="text-2xl font-bold tracking-tight text-white">
              ClinAssist
            </span>
          </Link>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center">
          <motion.img
            src="/calling.svg"
            alt="Hospital Patient Portal"
            className="w-full max-w-[28rem] drop-shadow-2xl mb-12"
            animate={{ y: [-15, 15, -15] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <h2 className="text-4xl font-bold mb-4">Join The Network</h2>
          <p className="text-slate-300 text-lg max-w-md leading-relaxed">
            Register securely to navigate wait times seamlessly or ambiently
            document future encounters.
          </p>
        </div>

        <div className="relative z-10 text-sm text-slate-500">
          © {new Date().getFullYear()} ClinAssist Smart Systems.
        </div>
      </motion.div>

      {/* Right side - Register Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white">
        <motion.div
          className="w-full max-w-sm my-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="text-center mb-8">
            <Link
              href="/"
              className="lg:hidden inline-flex items-center gap-2 mb-8"
            >
              <Image
                src="/LOGO.png"
                alt="ClinAssist Logo"
                width={32}
                height={32}
                className="rounded-lg object-contain"
              />
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                ClinAssist
              </span>
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Create Account
            </h1>
            <p className="text-slate-500 text-sm">
              Step securely into modern healthcare.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm mb-6 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg p-3 text-sm font-medium mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`relative rounded-xl p-3 cursor-pointer text-center transition-all border ${role === "doctor"
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  onClick={() => setRole("doctor")}
                >
                  <input
                    type="radio"
                    name="role"
                    value="doctor"
                    className="sr-only"
                    checked={role === "doctor"}
                    onChange={() => setRole("doctor")}
                  />
                  <Stethoscope
                    className={`w-5 h-5 mx-auto mb-1 ${role === "doctor" ? "text-blue-700" : "text-slate-400"}`}
                  />
                  <span
                    className={`block text-sm font-semibold ${role === "doctor" ? "text-blue-900" : "text-slate-600"}`}
                  >
                    Provider
                  </span>
                </label>
                <label
                  className={`relative rounded-xl p-3 cursor-pointer text-center transition-all border ${role === "patient"
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  onClick={() => setRole("patient")}
                >
                  <input
                    type="radio"
                    name="role"
                    value="patient"
                    className="sr-only"
                    checked={role === "patient"}
                    onChange={() => setRole("patient")}
                  />
                  <Activity
                    className={`w-5 h-5 mx-auto mb-1 ${role === "patient" ? "text-blue-700" : "text-slate-400"}`}
                  />
                  <span
                    className={`block text-sm font-semibold ${role === "patient" ? "text-blue-900" : "text-slate-600"}`}
                  >
                    Patient
                  </span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  name="name"
                  placeholder={
                    role === "doctor"
                      ? "Dr. Sakshi Deshmukh"
                      : "Ranjeet Choudhary"
                  }
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="email"
                  name="email"
                  placeholder="you@hospital.org"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm mt-6"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  Complete Registration
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center pt-6 border-t border-slate-100">
            <p className="text-slate-500 text-sm">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-blue-600 font-semibold hover:text-blue-800 transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
