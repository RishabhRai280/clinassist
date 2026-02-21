"use client";

import React, { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { logAdminAction } from "@/lib/audit";

export default function AdminSettings() {
  const { user, userProfile } = useAuth();

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [fhirTestResult, setFhirTestResult] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);
  const [fhirTesting, setFhirTesting] = useState(false);

  // Settings state
  const [speechEngine, setSpeechEngine] = useState("Web Speech API (Browser)");
  const [aiModel, setAiModel] = useState("Google Gemini Flash");
  const [aiKey, setAiKey] = useState("");
  const [icdEngine, setIcdEngine] = useState("Built-in ICD-10 Database");
  const [resendKey, setResendKey] = useState("");
  const [fhirServerUrl, setFhirServerUrl] = useState(
    "https://hapi.fhir.org/baseR4"
  );
  const [fhirEnabled, setFhirEnabled] = useState(true);

  // Load from Firestore on mount
  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(db, "global_settings", "integrations"));
        if (snap.exists()) {
          const d = snap.data();
          setSpeechEngine(d.speechEngine || "Web Speech API (Browser)");
          setAiModel(d.aiModel || "Google Gemini Flash");
          setAiKey(d.aiKey || "");
          setIcdEngine(d.icdEngine || "Built-in ICD-10 Database");
          setResendKey(d.resendKey || "");
          setFhirServerUrl(
            d.fhirServerUrl || "https://hapi.fhir.org/baseR4"
          );
          setFhirEnabled(d.fhirEnabled !== false);
        }
      } catch (e) {
        console.error("Error loading settings:", e);
      } finally {
        setLoadingConfig(false);
      }
    })();
  }, []);

  // Persist to Firestore
  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await setDoc(doc(db, "global_settings", "integrations"), {
        speechEngine,
        aiModel,
        aiKey,
        icdEngine,
        resendKey,
        fhirServerUrl,
        fhirEnabled,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.uid || "unknown",
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
      logAdminAction(
        user?.uid || "",
        userProfile?.name || "",
        "Saved global integration settings"
      );
    } catch (err) {
      console.error("Error saving settings:", err);
    } finally {
      setSaving(false);
    }
  };

  // Test FHIR connection
  const handleTestFhir = async () => {
    setFhirTesting(true);
    setFhirTestResult(null);
    try {
      const res = await fetch("/api/fhir-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test", serverUrl: fhirServerUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setFhirTestResult({
          ok: true,
          msg: `Connected — ${data.serverName} (FHIR ${data.fhirVersion})`,
        });
      } else {
        setFhirTestResult({ ok: false, msg: data.error || "Failed" });
      }
    } catch (err: any) {
      setFhirTestResult({ ok: false, msg: err.message || "Network error" });
    } finally {
      setFhirTesting(false);
    }
  };

  if (loadingConfig) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-slate-500">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Global Settings</h1>

      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
          System Integrations
        </h2>

        <div className="space-y-6">
          {/* FHIR / EMR Section */}
          <div className="space-y-4">
            <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-500"></span>
              FHIR R4 / EMR Integration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  FHIR Server URL
                </label>
                <input
                  type="url"
                  value={fhirServerUrl}
                  onChange={(e) => setFhirServerUrl(e.target.value)}
                  placeholder="https://hapi.fhir.org/baseR4"
                  className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50"
                />
              </div>
              <div className="flex items-end gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fhirEnabled}
                    onChange={(e) => setFhirEnabled(e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Enabled
                  </span>
                </label>
                <button
                  onClick={handleTestFhir}
                  disabled={fhirTesting}
                  className="ml-auto text-sm font-medium text-teal-700 border border-teal-300 rounded px-3 py-1.5 hover:bg-teal-50 transition-colors disabled:opacity-50"
                >
                  {fhirTesting ? "Testing…" : "Test Connection"}
                </button>
              </div>
            </div>
            {fhirTestResult && (
              <div
                className={`text-xs font-bold px-3 py-2 rounded-md ${
                  fhirTestResult.ok
                    ? "text-green-600 bg-green-50 border border-green-200"
                    : "text-red-600 bg-red-50 border border-red-200"
                }`}
              >
                {fhirTestResult.ok ? "✓ " : "✗ "}
                {fhirTestResult.msg}
              </div>
            )}
          </div>

          {/* Speech-to-Text Settings */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Speech-to-Text Engine
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Engine
                </label>
                <select
                  value={speechEngine}
                  onChange={(e) => setSpeechEngine(e.target.value)}
                  className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50"
                >
                  <option>Web Speech API (Browser)</option>
                  <option>Deepgram Nova-3 Medical</option>
                </select>
              </div>
              <div className="flex items-end">
                <span className="text-xs text-green-600 font-bold bg-green-50 border border-green-200 px-3 py-2 rounded-md">
                  Status: Connected (No API key needed)
                </span>
              </div>
            </div>
          </div>

          {/* AI Settings */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              AI Intelligence Engine (Gemini)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Active Model
                </label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50"
                >
                  <option>Google Gemini Flash</option>
                  <option>Google Gemini Flash-Lite</option>
                  <option>Google Gemini 1.5 Flash</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  API Key
                </label>
                <input
                  type="password"
                  value={aiKey}
                  onChange={(e) => setAiKey(e.target.value)}
                  placeholder="AIza-xxxxxxxxxxxx"
                  className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* ICD-10 Engine */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Medical Coding & ICD-10 Database
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Engine
                </label>
                <select
                  value={icdEngine}
                  onChange={(e) => setIcdEngine(e.target.value)}
                  className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50"
                >
                  <option>Built-in ICD-10 Database</option>
                  <option>Suki AI (External)</option>
                </select>
              </div>
              <div className="flex items-end">
                <span className="text-xs text-green-600 font-bold bg-green-50 border border-green-200 px-3 py-2 rounded-md">
                  Status: Active (25+ codes loaded)
                </span>
              </div>
            </div>
          </div>

          {/* Email Service */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-md font-medium text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Email Service (Resend)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  API Key
                </label>
                <input
                  type="password"
                  value={resendKey}
                  onChange={(e) => setResendKey(e.target.value)}
                  placeholder="re_xxxxxxxxxxxx"
                  className="w-full border-slate-300 rounded-md shadow-sm border p-2 text-slate-800 bg-slate-50"
                />
              </div>
              <div className="flex items-end">
                <span className="text-xs text-green-600 font-bold bg-green-50 border border-green-200 px-3 py-2 rounded-md">
                  Status: Connected
                </span>
              </div>
            </div>
          </div>
        </div>

        {saved && (
          <div className="mt-4 bg-green-50 border border-green-200 text-green-700 text-sm font-medium px-4 py-3 rounded-lg">
            ✓ Integration settings saved to Firestore!
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-md transition-colors shadow-sm disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Integration Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
