"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { VideoPlayer } from "@/components/telehealth/VideoPlayer";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useTelehealthData } from "@/hooks/useTelehealthData";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  PhoneOff,
  Activity,
  ClipboardList,
  Pill,
  AlertCircle,
  FileText,
  Loader2,
  Save,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { deleteRoom } from "@/lib/webrtc-signaling";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { logTelehealthSession, logConsultationSaved } from "@/lib/audit";

/* ─── Web Speech API type shim (browser-only) ─── */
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
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export default function TelehealthRoom() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomId = params.roomId as string;
  const isDoctor = searchParams.get("role") === "doctor";

  const {
    localStream,
    remoteStream,
    error,
    toggleCamera,
    toggleMic,
    createdRoomId,
    isEnded,
    startCall,
  } = useWebRTC(roomId);
  const { data: patientData, loading: patientLoading } =
    useTelehealthData(roomId);
  const { user, userProfile } = useAuth();

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  // ── Speech-to-Text (AI Scribe) state ──
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimText, setInterimText] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // ── Save Consultation state ──
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState("");

  // ── Sidebar tab state ──
  const [sidebarTab, setSidebarTab] = useState<"health" | "scribe">("health");

  const handleToggleMic = () => {
    toggleMic();
    setIsMuted(!isMuted);
  };

  const handleToggleVideo = () => {
    toggleCamera();
    setIsVideoOff(!isVideoOff);
  };

  const handleEndCall = async () => {
    // Stop speech recognition if running
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    if (user)
      logTelehealthSession(
        user.uid,
        userProfile?.name || "User",
        userProfile?.role || "patient",
        "Ended Call",
        roomId,
      );
    try {
      if (roomId) await deleteRoom(roomId);
    } catch (e) {
      console.error("Failed to delete room", e);
    }
    if (isDoctor) {
      router.push("/doctor/appointments");
    } else {
      router.push("/patient/appointments");
    }
  };

  /* ── Toggle Speech Recognition (AI Scribe) ── */
  const toggleListening = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setSpeechError("Speech recognition not supported. Use Chrome or Edge.");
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
      if (finalText) setTranscript((prev) => prev + finalText);
      setInterimText(interim);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setSpeechError("Microphone access denied.");
      } else if (event.error !== "aborted") {
        setSpeechError(`Speech error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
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

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  /* ── Save Consultation to Firestore ── */
  const handleSaveConsultation = async () => {
    if (!patientData && !transcript && !clinicalNotes) return;
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      await addDoc(collection(db, "consultations"), {
        appointmentId: roomId,
        patientId: patientData?.patientId || "",
        patientName: patientData?.patientName || "Unknown",
        doctorId: patientData?.doctorId || "",
        doctorName: patientData?.doctorName || "Unknown",
        type: "Telehealth",
        transcript: transcript || "",
        clinicalNotes: clinicalNotes || "",
        vitalsSnapshot: patientData?.vitals || [],
        conditionsSnapshot: patientData?.conditions || [],
        createdAt: serverTimestamp(),
      });
      setSaveSuccess(true);
      if (user)
        logConsultationSaved(
          user.uid,
          userProfile?.name || "Doctor",
          roomId,
          patientData?.patientName || "Unknown",
        );
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to save consultation:", err);
      setSaveError("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  /* ─── PRE-CALL SCREEN ─── */
  if (!hasJoined) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white border border-slate-100 p-10 rounded-3xl max-w-md shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500"></div>
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <VideoIcon size={40} />
          </div>
          <h2 className="text-3xl font-black mb-3 text-slate-900 tracking-tight">
            Ready to join?
          </h2>
          <p className="text-slate-500 mb-4 font-medium">
            You are about to enter a secure telehealth room. Your browser will
            request camera and microphone permissions.
          </p>

          {/* Show appointment context if available */}
          {patientData && (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6 text-left">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                Session Details
              </p>
              <p className="text-sm text-slate-700 font-bold">
                {isDoctor ? patientData.patientName : patientData.doctorName}
              </p>
              <p className="text-xs text-slate-500">
                {patientData.reason} &bull; {patientData.appointmentDate} at{" "}
                {patientData.appointmentTime}
              </p>
            </div>
          )}

          <button
            onClick={() => {
              setHasJoined(true);
              startCall();
              if (user)
                logTelehealthSession(
                  user.uid,
                  userProfile?.name || "User",
                  userProfile?.role || "patient",
                  "Joined Call",
                  roomId,
                );
            }}
            className="w-full py-4 bg-blue-600 rounded-2xl font-bold text-lg text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            Join Consultation
          </button>
          <button
            onClick={() =>
              router.push(
                isDoctor ? "/doctor/appointments" : "/patient/appointments",
              )
            }
            className="w-full py-4 mt-4 bg-slate-100 rounded-2xl font-bold text-slate-600 hover:bg-slate-200 transition-all"
          >
            Go Back
          </button>
          <p className="text-slate-400 text-xs mt-6 px-4">
            Please ensure you are in a quiet and well-lit environment.
          </p>
        </div>
      </div>
    );
  }

  /* ─── ERROR SCREEN ─── */
  if (error) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-center">
        <div className="bg-red-50 border border-red-200 text-slate-900 p-8 rounded-3xl max-w-md shadow-xl">
          <p className="font-bold text-red-600 mb-2 text-xl">
            Camera Access Denied
          </p>
          <p className="text-sm text-slate-600 mb-6">{error}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => startCall()}
              className="px-6 py-3 bg-red-600 text-white hover:bg-red-700 rounded-xl font-bold transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() =>
                router.push(
                  isDoctor ? "/doctor/appointments" : "/patient/appointments",
                )
              }
              className="px-6 py-3 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl font-bold transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeRoomId = roomId;

  /* ─── CALL ENDED SCREEN ─── */
  if (isEnded) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-center">
        <div className="bg-white border border-slate-100 text-slate-900 p-8 rounded-3xl max-w-lg shadow-xl">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <PhoneOff size={32} />
          </div>
          <h2 className="text-2xl font-black mb-2 tracking-tight">
            Call Ended
          </h2>
          <p className="text-slate-500 mb-6 font-medium">
            The consultation has ended.
          </p>

          {/* Post-call save option for doctors */}
          {isDoctor && (transcript || clinicalNotes) && (
            <div className="mb-6 text-left">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
                Save Consultation Record
              </p>
              <textarea
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Add final clinical notes before saving..."
                rows={3}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none mb-3"
              />
              {transcript && (
                <div className="bg-purple-50 border border-purple-100 p-3 rounded-xl mb-3">
                  <p className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">
                    AI Scribe Transcript
                  </p>
                  <p className="text-xs text-slate-600 max-h-20 overflow-y-auto">
                    {transcript}
                  </p>
                </div>
              )}
              <button
                onClick={handleSaveConsultation}
                disabled={isSaving}
                className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {isSaving
                  ? "Saving..."
                  : saveSuccess
                    ? "Saved!"
                    : "Save Consultation"}
              </button>
              {saveError && (
                <p className="text-xs text-red-500 mt-2">{saveError}</p>
              )}
              {saveSuccess && (
                <p className="text-xs text-emerald-600 mt-2 font-bold">
                  Consultation saved to records.
                </p>
              )}
            </div>
          )}

          <button
            onClick={() =>
              router.push(
                isDoctor ? "/doctor/appointments" : "/patient/appointments",
              )
            }
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  /* ─── MAIN CALL UI ─── */
  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 font-sans">
      {/* Save success toast */}
      {saveSuccess && (
        <div className="fixed top-6 right-6 z-[100] bg-emerald-600 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-pulse">
          <CheckCircle2 size={18} />
          Consultation saved to Firestore
        </div>
      )}

      <div className="max-w-[1400px] mx-auto h-[calc(100vh-4rem)] flex gap-6">
        {/* Left Column: Video Grids */}
        <div className="flex-1 flex flex-col gap-6 h-full">
          {/* Header */}
          <div className="flex items-center justify-between bg-white border border-slate-100 shadow-sm p-4 rounded-3xl">
            <div>
              <h1 className="text-slate-900 font-black text-xl tracking-tight">
                Virtual Consultation
              </h1>
              <p className="text-slate-500 text-sm font-medium">
                {isDoctor ? "Doctor View" : "Patient View"}
                {patientData && (
                  <span>
                    {" "}
                    &bull;{" "}
                    {isDoctor
                      ? patientData.patientName
                      : patientData.doctorName}
                  </span>
                )}
                <span>
                  {" "}
                  &bull; Room:{" "}
                  <span className="text-blue-600">
                    {activeRoomId || "Connecting..."}
                  </span>
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isListening && (
                <span className="flex items-center gap-1.5 bg-red-50 text-red-600 text-xs font-black px-3 py-1.5 rounded-full animate-pulse">
                  <Mic size={12} /> Recording
                </span>
              )}
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-emerald-600 text-sm font-bold uppercase tracking-widest hidden sm:block">
                Secure Session
              </span>
            </div>
          </div>

          {/* Videos Container */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 h-full relative">
            <div className="h-full">
              <VideoPlayer
                stream={remoteStream}
                fallbackText="Waiting for other participant to join..."
              />
            </div>
            <div className="h-full">
              <VideoPlayer
                stream={isVideoOff ? null : localStream}
                muted
                isLocal
                fallbackText="Camera is Off"
              />
            </div>
          </div>

          {/* Call Controls */}
          <div className="flex items-center justify-center gap-4 bg-white border border-slate-100 shadow-sm p-4 rounded-3xl">
            <button
              onClick={handleToggleMic}
              className={`p-4 rounded-full transition-all shadow-md ${isMuted ? "bg-red-500 text-white shadow-red-200" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <button
              onClick={handleToggleVideo}
              className={`p-4 rounded-full transition-all shadow-md ${isVideoOff ? "bg-red-500 text-white shadow-red-200" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              {isVideoOff ? <VideoOff size={24} /> : <VideoIcon size={24} />}
            </button>

            {/* AI Scribe Toggle (Doctor only) */}
            {isDoctor && (
              <button
                onClick={toggleListening}
                title={isListening ? "Stop AI Scribe" : "Start AI Scribe"}
                className={`p-4 rounded-full transition-all shadow-md ${isListening ? "bg-purple-600 text-white shadow-purple-200 ring-2 ring-purple-300 animate-pulse" : "bg-purple-50 text-purple-600 hover:bg-purple-100"}`}
              >
                <Sparkles size={24} />
              </button>
            )}

            {/* Save Button (Doctor only) */}
            {isDoctor && (
              <button
                onClick={handleSaveConsultation}
                disabled={isSaving}
                title="Save Consultation"
                className={`p-4 rounded-full transition-all shadow-md ${saveSuccess ? "bg-emerald-500 text-white shadow-emerald-200" : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"} disabled:opacity-50`}
              >
                {isSaving ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : saveSuccess ? (
                  <CheckCircle2 size={24} />
                ) : (
                  <Save size={24} />
                )}
              </button>
            )}

            <button
              onClick={handleEndCall}
              className="px-8 py-4 bg-red-600 text-white font-bold rounded-full hover:bg-red-700 transition-all flex items-center gap-2 shadow-lg shadow-red-200"
            >
              <PhoneOff size={20} />
              <span className="hidden sm:inline">End Call</span>
            </button>
          </div>
        </div>

        {/* Right Column: Health Context + AI Scribe Pane (Only on lg screens) */}
        <div className="hidden lg:flex w-96 flex-col gap-6 h-full">
          <div className="flex-1 bg-white border border-slate-100 shadow-sm rounded-3xl p-6 overflow-y-auto custom-scrollbar flex flex-col">
            {/* Tab Switcher */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setSidebarTab("health")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${sidebarTab === "health" ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}
              >
                Health Context
              </button>
              <button
                onClick={() => setSidebarTab("scribe")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${sidebarTab === "scribe" ? "bg-purple-600 text-white shadow-lg shadow-purple-200" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}
              >
                AI Scribe
                {isListening && (
                  <span className="ml-1.5 w-2 h-2 bg-red-400 rounded-full inline-block animate-pulse"></span>
                )}
              </button>
            </div>

            {/* ─── HEALTH CONTEXT TAB ─── */}
            {sidebarTab === "health" && (
              <div className="space-y-6 flex-1">
                {/* Patient Header */}
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <ClipboardList size={24} />
                  </div>
                  <div>
                    <h2 className="text-slate-900 font-black text-lg">
                      {patientLoading
                        ? "Loading..."
                        : patientData?.patientName || "Patient"}
                    </h2>
                    <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">
                      {patientData?.reason || "Live Summary"}
                    </p>
                  </div>
                </div>

                {patientLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                  </div>
                ) : (
                  <>
                    {/* Latest Vitals */}
                    <div>
                      <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Activity size={16} /> Latest Vitals
                      </h3>
                      <div className="space-y-3">
                        {patientData?.vitals &&
                        patientData.vitals.length > 0 ? (
                          patientData.vitals.map((v, i) => (
                            <div
                              key={i}
                              className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100"
                            >
                              <span className="text-slate-600 font-medium">
                                {v.name}
                              </span>
                              <span
                                className={`font-bold ${v.status === "critical" ? "text-red-600" : v.status === "caution" ? "text-amber-600" : "text-emerald-600"}`}
                              >
                                {v.value} {v.unit}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                            <p className="text-slate-400 text-sm">
                              No vitals data available
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Active Conditions (ICD-10) */}
                    <div>
                      <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                        <AlertCircle size={16} /> Active Conditions (ICD-10)
                      </h3>
                      <div className="space-y-3">
                        {patientData?.conditions &&
                        patientData.conditions.length > 0 ? (
                          patientData.conditions.map((c, i) => (
                            <div
                              key={i}
                              className="bg-slate-50 p-3 rounded-xl border border-slate-100"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-slate-800 font-bold">
                                  {c.name}
                                </span>
                                <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                                  {c.code}
                                </span>
                              </div>
                              <p className="text-slate-500 text-xs">
                                {c.description}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                            <p className="text-slate-400 text-sm">
                              No conditions on file
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Current Medications */}
                    {patientData?.medications &&
                      patientData.medications.length > 0 && (
                        <div>
                          <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Pill size={16} /> Current Medications
                          </h3>
                          <div className="space-y-2">
                            {patientData.medications.map((m, i) => (
                              <div
                                key={i}
                                className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100"
                              >
                                <div>
                                  <span className="text-slate-800 font-bold text-sm">
                                    {m.name}
                                  </span>
                                  <span className="text-slate-400 text-xs ml-2">
                                    {m.dose}
                                  </span>
                                </div>
                                <span className="text-slate-500 text-xs font-medium">
                                  {m.frequency}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </>
                )}
              </div>
            )}

            {/* ─── AI SCRIBE TAB ─── */}
            {sidebarTab === "scribe" && (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-4">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h2 className="text-slate-900 font-black text-lg">
                      AI Scribe
                    </h2>
                    <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">
                      {isListening ? "Listening..." : "Paused"}
                    </p>
                  </div>
                </div>

                {speechError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-medium px-3 py-2 rounded-xl mb-4">
                    {speechError}
                  </div>
                )}

                {/* Transcript Area */}
                <div className="flex-1 bg-slate-50 rounded-2xl border border-slate-100 p-4 overflow-y-auto min-h-[200px] mb-4">
                  {transcript || interimText ? (
                    <div className="text-sm text-slate-700 leading-relaxed">
                      {transcript}
                      {interimText && (
                        <span className="text-purple-500 opacity-70">
                          {interimText}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center py-8">
                      <Sparkles size={32} className="text-slate-300 mb-3" />
                      <p className="text-slate-400 text-sm font-medium">
                        {isDoctor
                          ? "Click the AI Scribe button to start live transcription during the consultation."
                          : "Transcription is managed by the doctor."}
                      </p>
                    </div>
                  )}
                </div>

                {/* Clinical Notes */}
                {isDoctor && (
                  <div className="space-y-3">
                    <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                      <FileText size={14} /> Clinical Notes
                    </h3>
                    <textarea
                      value={clinicalNotes}
                      onChange={(e) => setClinicalNotes(e.target.value)}
                      placeholder="Add clinical observations, diagnosis notes..."
                      rows={4}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none resize-none"
                    />
                    <button
                      onClick={handleSaveConsultation}
                      disabled={isSaving || (!transcript && !clinicalNotes)}
                      className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
                    >
                      {isSaving ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}
                      {saveSuccess ? "Saved!" : "Save Consultation"}
                    </button>
                    {saveError && (
                      <p className="text-xs text-red-500">{saveError}</p>
                    )}
                    {saveSuccess && (
                      <p className="text-xs text-emerald-600 font-bold">
                        Saved to Firestore
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
