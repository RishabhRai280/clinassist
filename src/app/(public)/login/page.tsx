"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2, Mail, Lock, ArrowRight, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { logLogin } from "@/lib/audit";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState("");
  const { signInWithGoogle } = useAuth();

  const handleGoogleLogin = async () => {
    try {
      setError("");
      setLoading(true);
      const result = await signInWithGoogle();

      // Role-based redirect: check Firestore for the user's role
      const userDoc = await getDoc(doc(db, "users", result.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        logLogin(
          result.user.uid,
          userData.name || result.user.displayName || "User",
          userData.role || "patient",
          "Google OAuth",
        );
        if (userData.role === "doctor") {
          router.push("/doctor");
        } else if (userData.role === "admin") {
          router.push("/admin");
        } else {
          router.push("/patient");
        }
      } else {
        logLogin(
          result.user.uid,
          result.user.displayName || "New User",
          "patient",
          "Google OAuth",
        );
        router.push("/patient");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to sign in with Google");
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      // 1. Authenticate with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // 2. Query Firestore to see their role
      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        logLogin(
          user.uid,
          userData.name || email,
          userData.role || "patient",
          "Email/Password",
        );
        if (userData.role === "doctor") {
          router.push("/doctor");
        } else if (userData.role === "admin") {
          router.push("/admin");
        } else {
          router.push("/patient");
        }
      } else {
        logLogin(user.uid, email, "patient", "Email/Password");
        router.push("/patient");
      }
    } catch (err: any) {
      console.error("Login Error:", err);
      // Convert ugly Firebase error into human-readable text
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else {
        setError(err.message || "Failed to securely authenticate.");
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
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.05]" />

        {/* Decorative blobs */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px]" />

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
            src="/waiting.svg"
            alt="Hospital Patient Portal"
            className="w-full max-w-[28rem] drop-shadow-2xl mb-12"
            animate={{ y: [-15, 15, -15] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <h2 className="text-4xl font-bold mb-4">Secure Portal Login</h2>
          <p className="text-slate-300 text-lg max-w-md leading-relaxed">
            Access your intelligent EMR dashboard, check queue statuses, and
            review patient histories safely.
          </p>
        </div>

        <div className="relative z-10 text-sm text-slate-500">
          © {new Date().getFullYear()} ClinAssist Smart Systems.
        </div>
      </motion.div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white">
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="text-center mb-10">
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
              Welcome Back
            </h1>
            <p className="text-slate-500 text-sm">
              Enter your credentials to access the system.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm mb-6 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
              {error}
            </div>
          )}

          {resetMsg && (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-sm mb-6 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
              {resetMsg}
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full mb-6 flex justify-center items-center gap-3 bg-white border border-slate-300 text-slate-700 py-3 rounded-xl font-semibold hover:bg-slate-50 active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
          >
            <Image
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google logo"
              width={20}
              height={20}
            />
            Continue with Google
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-sm font-medium text-slate-400">OR</span>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="email"
                  name="email"
                  placeholder="you@hospital.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!email) {
                      setError(
                        "Enter your email first, then click Forgot password.",
                      );
                      return;
                    }
                    try {
                      await sendPasswordResetEmail(auth, email);
                      setResetMsg(
                        "Password reset link sent! Check your inbox.",
                      );
                      setError("");
                    } catch (err: any) {
                      setError(err.message || "Failed to send reset email.");
                    }
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
              <strong className="text-slate-800 text-xs">
                Quick Login (click to fill):
              </strong>
              <div className="space-y-1.5">
                {[
                  {
                    label: "Patient",
                    email: "patient@cavista.com",
                    pw: "patient123",
                    color: "emerald",
                  },
                  {
                    label: "Doctor",
                    email: "doctor@cavista.com",
                    pw: "doctor123",
                    color: "blue",
                  },
                  {
                    label: "Admin",
                    email: "admin@cavista.com",
                    pw: "admin123",
                    color: "purple",
                  },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pw);
                      setError("");
                    }}
                    className={`w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md border transition-all hover:shadow-sm ${email === acc.email
                      ? "border-blue-400 bg-blue-50 text-blue-800"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                  >
                    <span className="font-semibold">{acc.label}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {acc.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In Securely
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-slate-100">
            <p className="text-slate-500 text-sm">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="text-blue-600 font-semibold hover:text-blue-800 transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
