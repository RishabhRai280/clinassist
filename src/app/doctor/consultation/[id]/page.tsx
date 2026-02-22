"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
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
  Search,
  Video,
  Phone,
  Volume2,
  CheckCircle2,
  BrainCircuit,
  Plus,
  X,
} from "lucide-react";
import { getPatient } from "@/types/consultation";
import type { DoctorReport, PatientReport } from "@/types/consultation";
import DoctorReportView from "@/components/doctor/DoctorReportView";
import PatientReportView from "@/components/doctor/PatientReportView";
// AIAgentAvatar removed from header per UI cleanup
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { logConsultationSaved, logEmrSync } from "@/lib/audit";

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
  const { user, userProfile } = useAuth();

  // ── Speech state ──
  const [isListening, setIsListening] = useState(false);
  const isListeningRef = useRef(false);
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
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isMeetingActive, setIsMeetingActive] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState<
    Array<{ role: string; text: string }>
  >([]);
  const [isWatchingLive, setIsWatchingLive] = useState(false);
  const [isEmailSending, setIsEmailSending] = useState(false);
  const meetingUrl = `https://meet.jit.si/Cavista-Consult-${id}-${patient.name.replace(/\s+/g, "-")}`;

  // ── ICD search state ──
  const [icdQuery, setIcdQuery] = useState("");
  const [icdResults, setIcdResults] = useState<
    Array<{
      code: string;
      description: string;
      category: string;
      suggestedTreatments: string[];
    }>
  >([]);
  const [isSearchingICD, setIsSearchingICD] = useState(false);
  const [selectedICDCodes, setSelectedICDCodes] = useState<
    Array<{
      code: string;
      description: string;
      category: string;
      suggestedTreatments: string[];
    }>
  >([]);

  /* ── Web Speech API: toggle listening ── */
  const toggleListening = useCallback(() => {
    if (isListeningRef.current) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      isListeningRef.current = false;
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
      // "aborted" fires naturally when we call .stop() — ignore it
      if (event.error === "aborted") return;
      console.error("[Speech Error]", event.error);
      if (event.error === "not-allowed") {
        setSpeechError(
          "Microphone access denied. Please allow mic permissions.",
        );
      } else {
        setSpeechError(`Speech error: ${event.error}`);
      }
      isListeningRef.current = false;
      setIsListening(false);
    };

    recognition.onend = () => {
      // Auto-restart if we're still in listening mode (browser may stop after silence)
      // Use the ref (not state) to avoid stale closure
      if (recognitionRef.current === recognition && isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          isListeningRef.current = false;
          setIsListening(false);
        }
      }
    };

    recognitionRef.current = recognition;
    setSpeechError(null);

    try {
      recognition.start();
      isListeningRef.current = true;
      setIsListening(true);
    } catch {
      setSpeechError("Could not start speech recognition.");
    }
  }, []);

  /* ── Web Speech API: Text-to-Speech (TTS) ── */
  // Real-time listener for AI Intake
  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(
      doc(db, "active-ai-consultations", id),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.transcript) {
            setLiveTranscript(data.transcript);
            // Auto-copy the transcript to the main text area if desired
            // setTranscript(data.transcript.map(t => `${t.role}: ${t.text}`).join('\n'));
          }
        }
      },
    );
    return () => unsub();
  }, [id]);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined") return;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    // Try to find a more natural voice
    const naturalVoice =
      voices.find(
        (v) => v.name.includes("Google") || v.name.includes("Premium"),
      ) || voices[0];
    utterance.voice = naturalVoice;
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    synth.speak(utterance);
  }, []);

  /* ── Teleconsultation: Start Meeting & Send Email ── */
  const handleStartMeeting = async () => {
    setIsEmailSending(true);
    try {
      // Mock API call to send email
      const response = await fetch("/api/send-consultation-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: patient.email,
          patientName: patient.name,
          meetingUrl: meetingUrl,
          id: id,
        }),
      });
      setIsMeetingActive(true);
      speak(
        `Initializing video consultation with ${patient.name}. The invite link has been sent to their email.`,
      );
    } catch (error) {
      console.error("Failed to send meeting link", error);
      // Still start meeting even if email fails in this demo
      setIsMeetingActive(true);
    } finally {
      setIsEmailSending(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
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

  /* ── ICD-10 Code Search ── */
  const handleICDSearch = async () => {
    if (!icdQuery.trim() || icdQuery.trim().length < 2) return;
    setIsSearchingICD(true);
    try {
      const res = await fetch(
        `/api/icd-lookup?q=${encodeURIComponent(icdQuery.trim())}&limit=5`,
      );
      const json = await res.json();
      if (json.success) {
        setIcdResults(json.data);
      }
    } catch (err) {
      console.error("[ICD Search Error]", err);
    } finally {
      setIsSearchingICD(false);
    }
  };

  /* ── Save reports to Firestore ── */
  const handleSaveToFirestore = async () => {
    if (!doctorReport || !patientReport) return;
    setIsSaving(true);
    setSaveError(null);

    try {
      const today = new Date().toISOString().split("T")[0];

      // Build primary ICD info from diagnoses for history page
      const primaryDiagnosis = doctorReport.diagnoses?.[0];
      const primaryIcdCode = primaryDiagnosis?.icdCode?.code || "";
      const primaryIcdDescription =
        primaryDiagnosis?.icdCode?.description || "";
      const reasonText =
        primaryDiagnosis?.condition ||
        doctorReport.historyOfPresentIllness ||
        transcript.slice(0, 80) ||
        "Consultation";

      // 1. Save the full consultation record to the consultations collection
      const consultationData = {
        patientId: id,
        patientName: patient.name,
        patientAge: patient.age,
        patientCondition: patient.condition,
        doctorId: user?.uid || "",
        doctorName: userProfile?.name || "Doctor",
        doctorReport: JSON.parse(JSON.stringify(doctorReport)),
        patientReport: JSON.parse(JSON.stringify(patientReport)),
        transcript,
        manualVitals: vitals,
        manualSymptoms: symptoms,
        clinicalNotes,
        createdAt: serverTimestamp(),
        date: today,
        dateOfVisit: today,
        reason: reasonText,
        icdCode: primaryIcdCode,
        icdDescription: primaryIcdDescription,
        type: "in-person",
        status: "completed",
        fhirSynced: false,
      };

      const consultRef = await addDoc(
        collection(db, "consultations"),
        consultationData,
      );
      console.log(`[ClinAssist] Consultation saved: ${consultRef.id}`);

      // 2. Try to push a summary document to the patient's user record
      //    This uses the demo patient email mapping to find the Firestore user doc
      const PATIENT_EMAIL_MAP: Record<string, string> = {
        "101": "patient@cavista.com",
        "501": "patient@cavista.com",
        "102": "patient@cavista.com",
        "502": "patient@cavista.com",
        "103": "patient@cavista.com",
        "503": "patient@cavista.com",
        "104": "patient@cavista.com",
      };

      // Build a clinical document entry for the patient's records
      const icdCodes =
        doctorReport.diagnoses?.map((d) => ({
          code: d.icdCode.code,
          description: d.icdCode.description,
          isValidated: d.icdCode.isValidated || false,
        })) || [];

      const newDocument = {
        name: `Consultation Report — ${today}`,
        date: today,
        type: "AI Clinical Report",
        provider: "Dr. Sakshi Deshmukh",
        size: `${Math.round(JSON.stringify(doctorReport).length / 1024)}KB`,
        consultationId: consultRef.id,
        diagnoses: doctorReport.diagnoses?.map((d) => d.condition) || [],
        icdCodes,
        medications:
          doctorReport.medications?.map((m) => `${m.name} ${m.dosage}`) || [],
        followUp: doctorReport.followUpRecommendation || "",
        patientSummary: patientReport.whatWeFound || "",
      };

      // If we have a mapping, update the patient's Firestore documents array
      const patientEmail = PATIENT_EMAIL_MAP[id];
      if (patientEmail) {
        // Look up user doc by iterating known UIDs — for demo, use the
        // patient@cavista.com user. In real prod, you'd query by email.
        try {
          // Attempt to update the first known patient user doc
          // The seed script creates users by their Firebase Auth UID,
          // so we use a generic approach: save to the consultations collection
          // and let the patient read from it.

          // Also save a reference in a shared "patient-consultations" doc
          const patientConsultRef = doc(db, "patient-consultations", id);
          await updateDoc(patientConsultRef, {
            documents: arrayUnion(newDocument),
            lastUpdated: serverTimestamp(),
          }).catch(async () => {
            // If the document doesn't exist yet, create it
            const { setDoc } = await import("firebase/firestore");
            await setDoc(patientConsultRef, {
              patientId: id,
              patientName: patient.name,
              documents: [newDocument],
              lastUpdated: serverTimestamp(),
            });
          });

          console.log("[ClinAssist] Patient consultation record updated");
        } catch (innerErr) {
          console.warn(
            "[ClinAssist] Could not update patient record:",
            innerErr,
          );
          // Not a fatal error — consultation was still saved
        }
      }

      // 3. Audit log for consultation save
      logConsultationSaved(
        user?.uid || "",
        userProfile?.name || "Doctor",
        consultRef.id,
        patient.name,
      );

      // 4. Auto-sync to FHIR server
      try {
        const syncRes = await fetch("/api/fhir-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "sync",
            patient: { name: patient.name },
            doctor: userProfile?.name || "Doctor",
            reason: reasonText,
            date: today,
            type: "in-person",
            icdCode: primaryIcdCode,
            icdDescription: primaryIcdDescription,
          }),
        });
        const syncData = await syncRes.json();
        if (syncData.success) {
          await updateDoc(doc(db, "consultations", consultRef.id), {
            fhirSynced: true,
            fhirResponseId: syncData.responseId || null,
            fhirSyncedAt: new Date().toISOString(),
          });
          logEmrSync(
            user?.uid || "",
            userProfile?.name || "Doctor",
            "success",
            `Auto-synced consultation ${consultRef.id} to FHIR (${syncData.resourcesCreated || 0} resources)`,
          );
          console.log("[ClinAssist] Auto-synced to FHIR server");
        } else {
          console.warn(
            "[ClinAssist] FHIR auto-sync returned error:",
            syncData.error,
          );
          logEmrSync(
            user?.uid || "",
            userProfile?.name || "Doctor",
            "failure",
            `Auto-sync failed for ${consultRef.id}: ${syncData.error}`,
          );
        }
      } catch (syncErr) {
        console.warn("[ClinAssist] FHIR auto-sync failed:", syncErr);
        // Not fatal — consultation was still saved locally
      }

      setSoapSaved(true);
    } catch (err) {
      console.error("[ClinAssist] Firestore save error:", err);
      setSaveError("Failed to save — check console for details.");
    } finally {
      setIsSaving(false);
    }
  };

  const hasReports = doctorReport && patientReport;

  /* ──────────────────────────────────────────────────────────
     RENDER
     ────────────────────────────────────────────────────────── */
  return (
    <div className="h-full flex flex-col gap-5 pt-12 md:pt-16">
      {/* ─── Header ─── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
            <Image
              src="/LOGO.png"
              alt="ClinAssist"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Consultation Room
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">Session #{id}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Patient pill */}
          <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-100">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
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
                <div className="flex gap-2">
                  <button
                    onClick={handleStartMeeting}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-sm ${
                      isMeetingActive
                        ? "bg-slate-700 hover:bg-slate-800"
                        : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200"
                    }`}
                  >
                    {isEmailSending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Video className="w-4 h-4" />
                    )}
                    {isMeetingActive ? "Meeting Active" : "Start Video Call"}
                  </button>
                  <button
                    onClick={toggleListening}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-sm ${
                      isListening
                        ? "bg-red-600 hover:bg-red-700 shadow-red-200"
                        : "bg-teal-600 hover:bg-teal-700 shadow-teal-200"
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
              </div>

              {isMeetingActive && (
                <div className="mb-4 aspect-video w-full bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden relative group">
                  <iframe
                    src={`${meetingUrl}#config.prejoinPageEnabled=false&interfaceConfig.TOOLBAR_BUTTONS=["microphone","camera","closedcaptions","desktop","fullscreen","fodeviceselection","hangup","profile","chat","recording","livestreaming","etherpad","sharedvideo","settings","raisehand","videoquality","filmstrip","invite","feedback","stats","shortcuts","tileview","videobackgroundblur","download","help","mute-everyone","e2ee"]`}
                    className="w-full h-full border-0"
                    allow="camera; microphone; display-capture; fullscreen; clipboard-read; clipboard-write; ghy"
                  />
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setIsMeetingActive(false)}
                      className="bg-red-600 text-white p-2 rounded-lg shadow-lg hover:bg-red-700"
                    >
                      End Meeting
                    </button>
                  </div>
                </div>
              )}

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
            {/* Live AI Feed Card */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl shadow-xl border border-white/20 p-5 text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                <BrainCircuit size={80} />
              </div>

              <h3 className="text-xs font-black uppercase tracking-widest mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="text-white" size={14} />
                  Live AI Intake Feed
                </span>
                {liveTranscript.length > 0 && (
                  <span className="flex items-center gap-1 bg-white/20 text-white px-2 py-0.5 rounded-full text-[8px] animate-pulse">
                    <Activity size={8} /> LIVE
                  </span>
                )}
              </h3>

              <div className="space-y-3 h-64 overflow-y-auto pr-2 custom-scrollbar-dark mb-4">
                {liveTranscript.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-60 py-10">
                    <Activity size={32} className="mb-2" />
                    <p className="text-[10px] font-bold">
                      Awaiting session data...
                    </p>
                  </div>
                ) : (
                  liveTranscript.slice(-10).map((msg, i) => (
                    <div
                      key={i}
                      className={`p-2 rounded-lg text-[11px] ${msg.role === "user" ? "bg-white/10 border border-white/10" : "bg-emerald-400/20 border border-white/10"}`}
                    >
                      <span
                        className={`font-black uppercase text-[8px] mr-2 ${msg.role === "user" ? "text-emerald-100" : "text-white"}`}
                      >
                        {msg.role === "user" ? "Patient" : "Aria"}
                      </span>
                      <p className="text-white/90 mt-0.5">{msg.text}</p>
                    </div>
                  ))
                )}
              </div>

              {liveTranscript.length > 0 && (
                <button
                  onClick={() => {
                    const fullText = liveTranscript
                      .map((m) => `${m.role.toUpperCase()}: ${m.text}`)
                      .join("\n\n");
                    setTranscript(fullText);
                  }}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40"
                >
                  Import All to Dictation
                </button>
              )}
            </div>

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

            {/* ICD-10 Quick Lookup */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Search className="w-4 h-4" /> ICD-10 Lookup & Select
              </h3>

              {/* Selected ICD Codes */}
              {selectedICDCodes.length > 0 && (
                <div className="mb-3 space-y-1.5">
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                    Selected Codes ({selectedICDCodes.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedICDCodes.map((c) => (
                      <span
                        key={c.code}
                        className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-200"
                      >
                        <code className="font-mono">{c.code}</code>
                        <button
                          onClick={() =>
                            setSelectedICDCodes((prev) =>
                              prev.filter((s) => s.code !== c.code),
                            )
                          }
                          className="ml-0.5 hover:text-red-600 transition-colors"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="e.g. hypertension, I10, asthma..."
                  value={icdQuery}
                  onChange={(e) => setIcdQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleICDSearch()}
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                />
                <button
                  onClick={handleICDSearch}
                  disabled={isSearchingICD || !icdQuery.trim()}
                  className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 disabled:bg-slate-300 transition-colors shrink-0"
                >
                  {isSearchingICD ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              {icdResults.length > 0 && (
                <div className="space-y-2 max-h-[240px] overflow-y-auto">
                  {icdResults.map((r, i) => {
                    const isSelected = selectedICDCodes.some(
                      (s) => s.code === r.code,
                    );
                    return (
                      <div
                        key={i}
                        className={`rounded-lg p-2.5 border transition-all ${isSelected ? "bg-emerald-100 border-emerald-300 ring-1 ring-emerald-400/30" : "bg-emerald-50 border-emerald-100"}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <code className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded border text-emerald-700 font-bold">
                            {r.code}
                          </code>
                          <span className="text-xs font-bold text-slate-800 line-clamp-1 flex-1">
                            {r.description}
                          </span>
                          <button
                            onClick={() => {
                              if (isSelected) {
                                setSelectedICDCodes((prev) =>
                                  prev.filter((s) => s.code !== r.code),
                                );
                              } else {
                                setSelectedICDCodes((prev) => [...prev, r]);
                              }
                            }}
                            className={`shrink-0 p-1 rounded-md transition-all ${isSelected ? "bg-red-100 text-red-600 hover:bg-red-200" : "bg-emerald-200 text-emerald-700 hover:bg-emerald-300"}`}
                            title={
                              isSelected ? "Remove" : "Select this ICD code"
                            }
                          >
                            {isSelected ? <X size={12} /> : <Plus size={12} />}
                          </button>
                        </div>
                        {r.suggestedTreatments?.length > 0 && (
                          <div className="mt-1.5">
                            <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-0.5">
                              Treatments
                            </p>
                            {r.suggestedTreatments.slice(0, 3).map((t, ti) => (
                              <p
                                key={ti}
                                className="text-[10px] text-slate-600 leading-snug"
                              >
                                • {t}
                              </p>
                            ))}
                            {r.suggestedTreatments.length > 3 && (
                              <p className="text-[10px] text-slate-400 italic">
                                +{r.suggestedTreatments.length - 3} more...
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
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

            <button
              onClick={() => speak(patientReport?.whatWeFound || "")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-all border border-emerald-200"
            >
              <Volume2 className="w-4 h-4" />
              Listen to Summary
            </button>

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
                onClick={handleSaveToFirestore}
                disabled={soapSaved || isSaving}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-colors ${
                  soapSaved
                    ? "bg-green-700 text-white cursor-default"
                    : isSaving
                      ? "bg-slate-300 text-white cursor-wait"
                      : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {soapSaved ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Saved to Firestore
                  </>
                ) : isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" /> Approve & Save
                  </>
                )}
              </button>
              {saveError && (
                <span className="text-xs text-red-600 font-medium ml-2">
                  {saveError}
                </span>
              )}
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
