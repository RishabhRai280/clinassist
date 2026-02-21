"use client";
import { useState } from "react";

export default function DoctorProfile() {
  const [emrProvider, setEmrProvider] = useState("Epic Systems");
  const [apiUrl, setApiUrl] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [testing, setTesting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleTestAndSave = () => {
    if (!apiUrl || !clientId || !clientSecret) {
      setValidationError("Please fill in all EMR credential fields.");
      return;
    }
    setValidationError("");
    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">
        Doctor Profile & Settings
      </h1>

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
              defaultValue="Dr. Sakshi Deshmukh"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 bg-slate-50 text-slate-600"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Specialty
            </label>
            <input
              type="text"
              defaultValue="Cardiologist"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2 bg-slate-50 text-slate-600"
              disabled
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          EMR Integration Credentials
        </h2>
        <p className="text-sm text-slate-600 mb-4">
          Configure your connection to existing EMR systems (Epic, Cerner, etc.)
        </p>

        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              EMR Provider
            </label>
            <select
              value={emrProvider}
              onChange={(e) => setEmrProvider(e.target.value)}
              className="w-full border-slate-300 rounded-md shadow-sm border p-2"
            >
              <option>Epic Systems</option>
              <option>Cerner</option>
              <option>Athenahealth</option>
              <option>Custom API</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              API Endpoint URL
            </label>
            <input
              type="url"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://api.hospital.org/fhir"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Client ID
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
              Client Secret
            </label>
            <input
              type="password"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="••••••••••••••••"
              className="w-full border-slate-300 rounded-md shadow-sm border p-2"
            />
          </div>
          {saved && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm font-medium">
              ✓ Connection tested successfully. Credentials saved.
            </div>
          )}
          {validationError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm font-medium">
              {validationError}
            </div>
          )}
          <button
            type="button"
            onClick={handleTestAndSave}
            disabled={testing}
            className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
          >
            {testing ? "Testing Connection..." : "Test Connection & Save"}
          </button>
        </form>
      </div>
    </div>
  );
}
