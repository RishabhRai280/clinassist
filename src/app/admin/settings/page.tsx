"use client";

import React, { useState } from "react";

export default function AdminSettings() {
  const [saved, setSaved] = useState(false);
  const [speechEngine, setSpeechEngine] = useState("Web Speech API (Browser)");
  const [aiModel, setAiModel] = useState("Google Gemini Flash");
  const [aiKey, setAiKey] = useState("AIza-xxxxxxxxxxxx");
  const [icdEngine, setIcdEngine] = useState("Built-in ICD-10 Database");
  const [resendKey, setResendKey] = useState("re_xxxxxxxxxxxx");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Global Settings</h1>

      <div className="bg-white rounded-lg shadow-sm p-6 border">
        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
          System Integrations
        </h2>

        <div className="space-y-6">
          {/* Speech-to-Text Settings */}
          <div className="space-y-4">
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
            Integration settings saved successfully!
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-md transition-colors shadow-sm"
          >
            Save Integration Settings
          </button>
        </div>
      </div>
    </div>
  );
}
