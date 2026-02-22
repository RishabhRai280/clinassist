"use client";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { logEmrSync } from "@/lib/audit";

export default function DoctorProfile() {
  const { user, userProfile } = useAuth();

  // Personal info state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [hospital, setHospital] = useState("");
  const [experience, setExperience] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // EMR state
  const [emrProvider, setEmrProvider] = useState("HAPI FHIR (Public Test)");
  const [apiUrl, setApiUrl] = useState("https://hapi.fhir.org/baseR4");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{
    ok: boolean;
    message: string;
    serverName?: string;
    fhirVersion?: string;
  } | null>(null);
  const [validationError, setValidationError] = useState("");
  const [loadedFromDb, setLoadedFromDb] = useState(false);

  // Load profile data from Firestore
  useEffect(() => {
    if (!userProfile) return;
    setFullName(userProfile.name || "");
    setEmail(userProfile.email || user?.email || "");
    setPhone(userProfile.phone || "");
    setSpecialty(userProfile.specialty || "");
    setLicenseNumber(userProfile.licenseNumber || "");
    setHospital(userProfile.hospital || "");
    setExperience(userProfile.experience || "");
  }, [userProfile, user]);

  // Load saved EMR config from Firestore on mount
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "emr_config", user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setEmrProvider(d.emrProvider || "HAPI FHIR (Public Test)");
          setApiUrl(d.apiUrl || "https://hapi.fhir.org/baseR4");
          setClientId(d.clientId || "");
          setClientSecret(d.clientSecret || "");
          setLoadedFromDb(true);
        }
      } catch (e) {
        console.error("Error loading EMR config:", e);
      }
    })();
  }, [user]);

  // Save personal profile to Firestore
  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      const docRef = doc(db, "users", user.uid);
      await updateDoc(docRef, {
        name: fullName,
        email,
        phone,
        specialty,
        licenseNumber,
        hospital,
        experience,
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      console.error("Error saving profile:", err);
    } finally {
      setSavingProfile(false);
    }
  };

  // Test Connection — hits real FHIR /metadata
  const handleTestConnection = async () => {
    if (!apiUrl) {
      setValidationError("Please provide an API Endpoint URL.");
      return;
    }
    setValidationError("");
    setConnectionResult(null);
    setTesting(true);

    try {
      const res = await fetch("/api/fhir-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test", serverUrl: apiUrl }),
      });
      const data = await res.json();

      if (data.success) {
        setConnectionResult({
          ok: true,
          message: `Connected to ${data.serverName} (FHIR ${data.fhirVersion})`,
          serverName: data.serverName,
          fhirVersion: data.fhirVersion,
        });
        logEmrSync(
          user?.uid || "",
          userProfile?.name || "",
          "success",
          "FHIR connection test succeeded",
        );
      } else {
        setConnectionResult({
          ok: false,
          message: data.error || "Connection failed",
        });
        logEmrSync(
          user?.uid || "",
          userProfile?.name || "",
          "failure",
          `FHIR connection test failed: ${data.error}`,
        );
      }
    } catch (err: any) {
      setConnectionResult({
        ok: false,
        message: err.message || "Network error",
      });
    } finally {
      setTesting(false);
    }
  };

  // Save credentials to Firestore
  const handleSaveCredentials = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "emr_config", user.uid), {
        emrProvider,
        apiUrl,
        clientId,
        clientSecret,
        updatedAt: new Date().toISOString(),
      });
      setLoadedFromDb(true);
      logEmrSync(
        user.uid,
        userProfile?.name || "",
        "success",
        "EMR credentials saved to Firestore",
      );
    } catch (err) {
      console.error("Error saving EMR config:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100">
          <Image src="/LOGO.png" alt="ClinAssist" width={32} height={32} className="object-contain" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">
          Doctor Profile & Settings
        </h1>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          Personal Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91-9876543211"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Specialty
            </label>
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            >
              <option value="">Select Specialty</option>
              <option>Cardiologist</option>
              <option>General Physician</option>
              <option>Pulmonologist</option>
              <option>Dermatologist</option>
              <option>Neurologist</option>
              <option>Orthopedic Surgeon</option>
              <option>Pediatrician</option>
              <option>Psychiatrist</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              License Number
            </label>
            <input
              type="text"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              placeholder="MH-2024-98765"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Hospital / Clinic
            </label>
            <input
              type="text"
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              placeholder="CAVISTA General Hospital"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Experience
            </label>
            <input
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="12 years"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-700 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>
        </div>
        {profileSaved && (
          <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-md text-sm font-medium">
            ✓ Profile saved successfully.
          </div>
        )}
        <div className="flex gap-3 mt-4">
          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={savingProfile}
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-5 rounded-md transition-colors disabled:opacity-50 shadow-sm"
          >
            {savingProfile ? "Saving…" : "Save Profile"}
          </button>
        </div>
      </div>

      {/* EMR Integration Credentials */}
      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              EMR Integration Credentials
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Configure your FHIR R4 server connection. Default: HAPI Public
              Test Server (no auth required).
            </p>
          </div>
          {loadedFromDb && (
            <span className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
              Saved
            </span>
          )}
        </div>

        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              EMR Provider
            </label>
            <select
              value={emrProvider}
              onChange={(e) => setEmrProvider(e.target.value)}
              className="w-full border-slate-300 rounded-md shadow-sm border p-2"
            >
              <option>HAPI FHIR (Public Test)</option>
              <option>Epic Systems</option>
              <option>Cerner</option>
              <option>Athenahealth</option>
              <option>Custom FHIR R4</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              FHIR Server URL
            </label>
            <input
              type="url"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://hapi.fhir.org/baseR4"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Client ID{" "}
                <span className="text-slate-400">(optional for HAPI)</span>
              </label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Enter Client ID"
                className="w-full border-slate-300 rounded-md shadow-sm border p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Client Secret{" "}
                <span className="text-slate-400">(optional for HAPI)</span>
              </label>
              <input
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full border-slate-300 rounded-md shadow-sm border p-2"
              />
            </div>
          </div>

          {/* Connection Test Result */}
          {connectionResult && (
            <div
              className={`px-4 py-3 rounded-md text-sm font-medium ${connectionResult.ok
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
                }`}
            >
              {connectionResult.ok ? "✓ " : "✗ "}
              {connectionResult.message}
            </div>
          )}
          {validationError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm font-medium">
              {validationError}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
            >
              {testing ? "Testing…" : "Test Connection"}
            </button>
            <button
              type="button"
              onClick={handleSaveCredentials}
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Credentials"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
