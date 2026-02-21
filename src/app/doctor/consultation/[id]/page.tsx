"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Mic,
  MicOff,
  Loader2,
  Sparkles,
  User,
  Activity,
  FileText,
  Heart,
  AlertCircle,
  Pill,
  ClipboardList,
  Download,
} from "lucide-react";
import { getPatient } from "@/types/consultation";
import type { DoctorReport, PatientReport } from "@/types/consultation";
import DoctorReportView from "@/components/doctor/DoctorReportView";
import PatientReportView from "@/components/doctor/PatientReportView";

/* ──────────────────────────────────────────────────────────────
   Web Speech API type shim (browser-only, no npm package needed)
   ────────────────────────────────────────────────────────────── */
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: ISpeechRecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
interface ISpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

function getSpeechRecognition(): (new () => ISpeechRecognition) | null {
  if (typeof window === "undefined") return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/* ──────────────────────────────────────────────────────────────
   Main Consultation Room Component
   ────────────────────────────────────────────────────────────── */
export default function ConsultationRoom({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  const patient = getPatient(id);

  // ── Speech state ──
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimText, setInterimText] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // ── AI state ──
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [doctorReport, setDoctorReport] = useState<DoctorReport | null>(null);
  const [patientReport, setPatientReport] = useState<PatientReport | null>(
    null,
  );
  const [activeReportTab, setActiveReportTab] = useState<"doctor" | "patient">(
    "doctor",
  );

  // ── Manual clinical input ──
  const [vitals, setVitals] = useState({ bp: "", hr: "", temp: "" });
  const [symptoms, setSymptoms] = useState("");
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [soapSaved, setSoapSaved] = useState(false);

  /* ── Web Speech API: toggle listening ── */
  const toggleListening = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setSpeechError(
        "Speech recognition is not supported in this browser. Please use Chrome or Edge.",
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      let finalText = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += result[0].transcript + " ";
        } else {
          interim += result[0].transcript;
        }
      }
      if (finalText) {
        setTranscript((prev) => prev + finalText);
      }
      setInterimText(interim);
    };

    recognition.onerror = (event) => {
      console.error("[Speech Error]", event.error);
      if (event.error === "not-allowed") {
        setSpeechError(
          "Microphone access denied. Please allow mic permissions.",
        );
      } else if (event.error !== "aborted") {
        setSpeechError(`Speech error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      // Auto-restart if we're still in listening mode (browser may stop after silence)
      if (recognitionRef.current === recognition && isListening) {
        try {
          recognition.start();
        } catch {
          setIsListening(false);
        }
      }
    };

    recognitionRef.current = recognition;
    setSpeechError(null);

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setSpeechError("Could not start speech recognition.");
    }
  }, [isListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  /* ── Extract EMR via Gemini ── */
  const handleExtractEMR = async () => {
    const textToAnalyze = transcript.trim();
    if (!textToAnalyze || textToAnalyze.length < 10) return;

    setIsExtracting(true);
    setExtractionError(null);

    try {
      const res = await fetch("/api/extract-emr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: textToAnalyze,
          patientName: patient.name,
          patientAge: patient.age,
          existingCondition: patient.condition,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setDoctorReport(json.data.doctorReport);
        setPatientReport(json.data.patientReport);
      } else {
        setExtractionError(json.error || "Failed to extract EMR");
      }
    } catch (err) {
      console.error("[EMR Extraction Error]", err);
      setExtractionError("Network error — could not reach AI service.");
    } finally {
      setIsExtracting(false);
    }
  };

  const hasReports = doctorReport && patientReport;

  /* ──────────────────────────────────────────────────────────
     RENDER
     ────────────────────────────────────────────────────────── */
  return (
    <div className="h-full flex flex-col gap-5">
      {/* ─── Header ─── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Consultation Room
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Session #{id}</p>
        </div>
        <div className="flex items-center gap-4">
          {/* Patient pill */}
          <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-100">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{patient.name}</p>
              <p className="text-xs text-slate-500">
                {patient.age} yrs &middot; {patient.condition}
              </p>
            </div>
          </div>
          {/* Status badge */}
          <span
            className={`text-xs px-3 py-1 rounded-full font-bold ${
              patient.status === "Critical"
                ? "bg-red-100 text-red-700"
                : patient.status === "Follow-up"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-green-100 text-green-700"
            }`}
          >
            {patient.status}
          </span>
        </div>
      </div>

      {/* ─── Main grid (before report generation) ─── */}
      {!hasReports && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-5 min-h-0">
          {/* Left 2/3 — Live Dictation */}
          <div className="col-span-1 lg:col-span-2 flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-base font-black text-slate-800 flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      isListening ? "bg-red-500 animate-pulse" : "bg-slate-300"
                    }`}
                  />
                  Live Dictation
                  <span className="text-xs font-medium text-slate-400 ml-1">
                    (Web Speech API)
                  </span>
                </h2>
                <button
                  onClick={toggleListening}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-sm ${
                    isListening
                      ? "bg-red-600 hover:bg-red-700 shadow-red-200"
                      : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" /> Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" /> Start Dictation
                    </>
                  )}
                </button>
              </div>

              {speechError && (
                <div className="mb-3 px-4 py-2 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {speechError}
                </div>
              )}

              {/* Transcript area */}
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-y-auto min-h-[200px]">
                {transcript || interimText ? (
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {transcript}
                    {interimText && (
                      <span className="text-slate-400 italic">
                        {interimText}
                      </span>
                    )}
                  </p>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                    <Mic className="w-8 h-8" />
                    <p className="text-sm">
                      Click &ldquo;Start Dictation&rdquo; and speak to begin
                    </p>
                  </div>
                )}
              </div>

              {/* Extract button */}
              <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  {transcript.split(/\s+/).filter(Boolean).length} words
                </p>
                <button
                  onClick={handleExtractEMR}
                  disabled={isExtracting || !transcript.trim()}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-sm ${
                    isExtracting || !transcript.trim()
                      ? "bg-slate-300 cursor-not-allowed"
                      : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-200"
                  }`}
                >
                  {isExtracting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing with Gemini...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate AI Reports
                    </>
                  )}
                </button>
              </div>

              {extractionError && (
                <div className="mt-3 px-4 py-2 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {extractionError}
                </div>
              )}
            </div>
          </div>

          {/* Right 1/3 — Clinical Observations + Patient Context */}
          <div className="col-span-1 flex flex-col gap-5 overflow-y-auto">
            {/* Patient Context Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Patient Context
              </h3>
              <div className="space-y-2 text-sm">
                <Row label="Blood Group" value={patient.bloodGroup || "N/A"} />
                <Row
                  label="Allergies"
                  value={
                    patient.allergies?.length
                      ? patient.allergies.join(", ")
                      : "None"
                  }
                />
                <Row
                  label="Current Meds"
                  value={
                    patient.currentMedications?.length
                      ? patient.currentMedications.join(", ")
                      : "None"
                  }
                />
                <Row label="Last Visit" value={patient.lastVisit} />
              </div>
            </div>

            {/* Manual Clinical Input */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Clinical Observations
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Vitals
                  </p>
                  <div className="space-y-2">
                    {[
                      {
                        label: "BP",
                        key: "bp",
                        placeholder: "e.g. 120/80 mmHg",
                      },
                      {
                        label: "Heart Rate",
                        key: "hr",
                        placeholder: "e.g. 72 bpm",
                      },
                      {
                        label: "Temp",
                        key: "temp",
                        placeholder: "e.g. 98.6 °F",
                      },
                    ].map(({ label, key, placeholder }) => (
                      <div key={key} className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-500 w-20 shrink-0">
                          {label}
                        </label>
                        <input
                          type="text"
                          placeholder={placeholder}
                          value={vitals[key as keyof typeof vitals]}
                          onChange={(e) =>
                            setVitals((v) => ({ ...v, [key]: e.target.value }))
                          }
                          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Symptoms
                  </p>
                  <textarea
                    placeholder="Enter patient symptoms..."
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Clinical Notes
                  </p>
                  <textarea
                    placeholder="Additional observations..."
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Reports View (after generation) ─── */}
      {hasReports && (
        <div className="flex-1 flex flex-col gap-5 overflow-hidden">
          {/* Tab bar */}
          <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-2">
            <TabButton
              icon={<ClipboardList className="w-4 h-4" />}
              label="Doctor Report"
              active={activeReportTab === "doctor"}
              onClick={() => setActiveReportTab("doctor")}
            />
            <TabButton
              icon={<Heart className="w-4 h-4" />}
              label="Patient Summary"
              active={activeReportTab === "patient"}
              onClick={() => setActiveReportTab("patient")}
            />

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => {
                  setDoctorReport(null);
                  setPatientReport(null);
                }}
                className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Back to Dictation
              </button>
              <button
                onClick={() => {
                  setSoapSaved(true);
                  setTimeout(() => setSoapSaved(false), 3000);
                }}
                disabled={soapSaved}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-colors ${
                  soapSaved
                    ? "bg-green-700 text-white cursor-default"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {soapSaved ? (
                  "Saved to EMR"
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" /> Approve & Save
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Report content */}
          <div className="flex-1 overflow-y-auto rounded-2xl bg-slate-50 p-6">
            {activeReportTab === "doctor" && doctorReport && (
              <DoctorReportView report={doctorReport} />
            )}
            {activeReportTab === "patient" && patientReport && (
              <PatientReportView report={patientReport} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Small helpers ── */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-slate-50 last:border-0">
      <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">
        {label}
      </span>
      <span className="text-slate-800 font-medium text-xs text-right max-w-[60%]">
        {value}
      </span>
    </div>
  );
}

function TabButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
        active
          ? "bg-slate-900 text-white shadow-sm"
          : "text-slate-500 hover:bg-slate-100"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
