"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
    Video,
    Mic,
    MicOff,
    PhoneOff,
    MessageSquare,
    Send,
    Sparkles,
    Activity,
    BrainCircuit,
    User,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { getPatient } from "@/types/consultation";
import { AIAgentAvatar } from "@/components/shared/AIAgentAvatar";
import { db } from "@/lib/firebase";
import { doc, arrayUnion, serverTimestamp, setDoc } from "firebase/firestore";

export default function PatientTeleconsultation({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = React.use(params);
    const router = useRouter();
    const patient = getPatient(id);
    const [isJoined, setIsJoined] = useState(false);
    const [agentState, setAgentState] = useState<"idle" | "speaking">("idle");
    const [interimTranscript, setInterimTranscript] = useState<string>("");
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [textInput, setTextInput] = useState("");
    const [messages, setMessages] = useState<
        Array<{ role: "user" | "ai"; text: string }>
    >([]);

    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const videoPreviewRef = useRef<HTMLVideoElement>(null);
    const recognitionRef = useRef<any>(null);

    // Auto-scroll transcript
    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, interimTranscript]);

    // ── Text-to-Speech (TTS) ──
    const speak = useCallback((text: string, onEnd?: () => void) => {
        if (typeof window === "undefined") return;
        const synth = window.speechSynthesis;
        synth.cancel(); // prevent overlapping utterances
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = synth.getVoices();
        const naturalVoice =
            voices.find(
                (v) => v.name.includes("Google") || v.name.includes("Premium"),
            ) || voices[0];

        utterance.voice = naturalVoice;
        utterance.rate = 0.95;

        utterance.onstart = () => setAgentState("speaking");
        utterance.onend = () => {
            setAgentState("idle");
            if (onEnd) onEnd();
        };

        synth.speak(utterance);
    }, []);

    // ── Speech-to-Text (STT) ──
    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch { }
        }
        setIsListening(false);
        setInterimTranscript("");
    }, []);

    const startListening = useCallback(() => {
        // Don't start if AI is speaking or already listening
        if (agentState === "speaking" || isProcessing) return;
        stopListening();

        const SpeechRecognition =
            (window as any).SpeechRecognition ||
            (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    setMessages((prev: any) => [
                        ...prev,
                        { role: "user", text: transcript },
                    ]);
                    setInterimTranscript("");
                    recognition.stop();
                    processAIResponse(transcript);
                } else {
                    interim += transcript;
                }
            }
            setInterimTranscript(interim);
        };
        recognition.onerror = () => {
            setIsListening(false);
            setInterimTranscript("");
        };
        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
    }, [agentState, isProcessing, stopListening]);

    // Toggle mic manually
    const handleMicToggle = useCallback(() => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    }, [isListening, startListening, stopListening]);

    // Send text message manually
    const handleTextSend = useCallback(() => {
        if (!textInput.trim() || isProcessing || agentState === "speaking") return;
        const msg = textInput.trim();
        setTextInput("");
        stopListening();
        setMessages((prev: any) => [...prev, { role: "user", text: msg }]);
        processAIResponse(msg);
    }, [textInput, isProcessing, agentState, stopListening]);

    // ── Process AI Response ──
    const processAIResponse = async (userText: string) => {
        setIsProcessing(true);
        try {
            const res = await fetch(
                "http://localhost:8000/api/health-companion/chat",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ patient_id: id, message: userText }),
                },
            );
            const data = await res.json();
            const aiText =
                data.message ||
                "I've noted that down. Can you tell me more about how you're feeling?";

            setMessages((prev: any) => [...prev, { role: "ai", text: aiText }]);
            speak(aiText, () => {
                // After Aria finishes speaking, auto-start listening again
                setTimeout(() => startListening(), 600);
            });

            const sessionRef = doc(db, "active-ai-consultations", id);
            await setDoc(
                sessionRef,
                {
                    patientId: id,
                    patientName: patient.name,
                    lastMessage: aiText,
                    transcript: arrayUnion(
                        {
                            role: "user",
                            text: userText,
                            timestamp: new Date().toISOString(),
                        },
                        {
                            role: "ai",
                            text: aiText,
                            timestamp: new Date().toISOString(),
                        },
                    ),
                    status: "active",
                    updatedAt: serverTimestamp(),
                },
                { merge: true },
            );
        } catch {
            const fallback =
                "I'm connecting to my medical knowledge base, just a moment.";
            setMessages((prev: any) => [...prev, { role: "ai", text: fallback }]);
            speak(fallback, () => {
                setTimeout(() => startListening(), 600);
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleJoin = async () => {
        setIsJoined(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
            });
            if (videoPreviewRef.current) {
                videoPreviewRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera access denied", err);
        }

        speak(
            `Hello ${patient.name.split(" ")[0]}, I am Aria, your AI Clinical Assistant. Dr. Sakshi Deshmukh has assigned me to perform your initial intake. How are you feeling today?`,
            () => {
                startListening();
            },
        );
    };

    const handleDisconnect = () => {
        stopListening();
        window.speechSynthesis.cancel();
        if (videoPreviewRef.current?.srcObject) {
            (videoPreviewRef.current.srcObject as MediaStream)
                .getTracks()
                .forEach((t) => t.stop());
        }
        router.push("/patient");
    };

    useEffect(() => {
        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
            window.speechSynthesis.cancel();
        };
    }, []);

    return (
        <div className="h-full bg-gradient-to-br from-emerald-50 via-white to-teal-50 text-slate-900 flex flex-col overflow-hidden relative">
            {/* ── Header Overlay ── */}
            <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex items-center justify-between z-50 bg-white/70 backdrop-blur-md border-b border-slate-200 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/10 border border-emerald-400/20">
                        <Video size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-base font-black tracking-tight text-slate-900 uppercase">
                            AI Video Call
                        </h1>
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-[0.1em]">
                                Secure Protocol Active
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-[9px] items-center gap-2 font-black text-slate-500 uppercase tracking-widest flex justify-end">
                            AI Assistant Aria
                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                        </p>
                        <p className="text-[11px] text-emerald-700 font-black uppercase tracking-tighter mt-0.5">
                            Live Intake Session
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Main Content Area ── */}
            <div className="flex-1 relative flex overflow-hidden">
                {!isJoined ? (
                    /* ── LOBBY / PRE-JOIN ── */
                    <div className="flex-1 flex items-center justify-center p-6 relative z-10 bg-transparent">
                        {/* Abstract Backgrounds for Lobby */}
                        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
                        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-md w-full bg-white/80 backdrop-blur-xl p-10 rounded-[3rem] border border-slate-200 shadow-2xl text-center relative z-20"
                        >
                            <div className="w-20 h-20 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-emerald-600 border border-emerald-500/10">
                                <Activity size={40} className="animate-pulse" />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter uppercase italic">
                                AI Video Lobby
                            </h2>
                            <p className="text-slate-500 text-sm mb-12 leading-relaxed font-semibold uppercase tracking-wide">
                                Ensure you are in a quiet room and your face is clearly visible.
                                Aria will start the intake immediately.
                            </p>

                            <div className="space-y-4">
                                <button
                                    onClick={handleJoin}
                                    className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black transition-all shadow-xl shadow-emerald-200 active:scale-95 flex items-center justify-center gap-3 text-lg uppercase italic tracking-widest"
                                >
                                    Start Intake
                                </button>
                                <button
                                    onClick={() => router.back()}
                                    className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-2xl font-bold transition-all border border-slate-200 uppercase tracking-widest text-xs"
                                >
                                    Go Back
                                </button>
                            </div>
                        </motion.div>
                    </div>
                ) : (
                    /* ── ACTIVE CHAT / VIDEO ── */
                    <div className="w-full h-full relative flex overflow-hidden bg-white">
                        {/* THE AI AGENT BACKGROUND */}
                        <div className="absolute inset-0 z-0 flex items-center justify-center">
                            <div className="w-full h-full max-w-[1000px] mx-auto relative">
                                <AIAgentAvatar
                                    state={agentState}
                                    size="full"
                                    className="brightness-[1.02] contrast-[1.05]"
                                />
                            </div>
                            {/* Refinement Overlays for Light Theme Visibility */}
                            <div className="absolute inset-y-0 left-0 w-[48%] bg-gradient-to-r from-white via-white/80 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-white via-white/70 to-transparent" />
                            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/60 to-transparent" />
                        </div>

                        {/* ── Immersive UI Overlays ── */}
                        <div className="flex-1 relative z-10 flex flex-col md:flex-row p-4 sm:p-6 pt-24 sm:pt-28 gap-4 sm:gap-6 items-stretch">

                            {/* LEFT: Transcription / Chat Panel */}
                            <motion.div
                                initial={{ x: -40, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                className="w-full md:w-[380px] lg:w-[420px] shrink-0 bg-white/70 backdrop-blur-3xl rounded-[2.5rem] border border-slate-200/50 flex flex-col overflow-hidden shadow-2xl"
                            >
                                {/* Panel Header */}
                                <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/10">
                                            <BrainCircuit className="text-white" size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600">
                                                Intake Feed
                                            </p>
                                            <p className="text-xs font-black text-slate-900 uppercase italic">
                                                Real-time Transcription
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                                        <Activity
                                            className="text-emerald-500 animate-pulse"
                                            size={11}
                                        />
                                        <span className="text-[8px] font-black text-emerald-600 uppercase tracking-tighter">
                                            Synced
                                        </span>
                                    </div>
                                </div>

                                {/* Chat History Area */}
                                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 scroll-smooth custom-scrollbar">
                                    {messages.length === 0 && !interimTranscript && (
                                        <div className="h-full flex flex-col items-center justify-center text-center opacity-40 text-slate-500 p-8">
                                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 border border-slate-200/50">
                                                <MessageSquare size={24} className="text-emerald-600" />
                                            </div>
                                            <p className="text-[10px] font-black uppercase tracking-widest leading-loose">
                                                Speak or type to begin intake...
                                            </p>
                                        </div>
                                    )}

                                    {messages.map((msg, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                                        >
                                            <div className="flex items-center gap-2 mb-1.5 px-1">
                                                <span
                                                    className={`text-[8px] font-black uppercase tracking-[0.2em] ${msg.role === "user" ? "text-emerald-700" : "text-slate-500"}`}
                                                >
                                                    {msg.role === "user" ? "Your Input" : "Aria Assistant"}
                                                </span>
                                            </div>
                                            <div
                                                className={`px-5 py-4 rounded-[1.5rem] text-sm leading-relaxed max-w-[92%] shadow-sm font-medium ${msg.role === "user"
                                                        ? "bg-emerald-600 text-white rounded-tr-none shadow-emerald-500/10"
                                                        : "bg-white border border-slate-100 text-slate-800 rounded-tl-none shadow-inner"
                                                    }`}
                                            >
                                                {msg.text}
                                            </div>
                                        </motion.div>
                                    ))}

                                    {interimTranscript && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex flex-col items-end pb-2"
                                        >
                                            <span className="text-[8px] font-black text-emerald-600 uppercase mb-1.5 tracking-widest px-2 flex items-center gap-2">
                                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                                                Listening...
                                            </span>
                                            <div className="px-5 py-4 rounded-[1.5rem] rounded-tr-none text-sm bg-emerald-50 border border-emerald-100 text-emerald-700 italic shadow-sm">
                                                {interimTranscript}
                                            </div>
                                        </motion.div>
                                    )}

                                    {isProcessing && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex flex-col items-start"
                                        >
                                            <div className="px-5 py-4 rounded-[1.5rem] rounded-tl-none bg-slate-50 border border-slate-100">
                                                <div className="flex gap-1 items-center">
                                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                                                    <span
                                                        className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"
                                                        style={{ animationDelay: "0.15s" }}
                                                    />
                                                    <span
                                                        className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"
                                                        style={{ animationDelay: "0.3s" }}
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                    <div ref={transcriptEndRef} />
                                </div>

                                {/* HUD Controls */}
                                <div className="p-4 bg-slate-50/80 border-t border-slate-100 space-y-4">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={textInput}
                                            onChange={(e) => setTextInput(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && handleTextSend()}
                                            placeholder={
                                                agentState === "speaking"
                                                    ? "Aria is responding..."
                                                    : "Type your message..."
                                            }
                                            disabled={isProcessing || agentState === "speaking"}
                                            className="flex-1 px-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 disabled:opacity-50 transition-all shadow-inner"
                                        />

                                        <button
                                            onClick={handleMicToggle}
                                            disabled={isProcessing || agentState === "speaking"}
                                            className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center transition-all disabled:opacity-50 ${isListening
                                                    ? "bg-red-600 text-white shadow-xl shadow-red-500/30 animate-pulse"
                                                    : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xl shadow-emerald-600/20"
                                                }`}
                                        >
                                            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                                        </button>

                                        <button
                                            onClick={handleTextSend}
                                            disabled={!textInput.trim() || isProcessing || agentState === "speaking"}
                                            className="w-14 h-14 shrink-0 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl flex items-center justify-center transition-all disabled:opacity-30 shadow-xl shadow-slate-900/10"
                                        >
                                            <Send size={20} />
                                        </button>
                                    </div>

                                    <button
                                        onClick={handleDisconnect}
                                        className="w-full py-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-2xl font-black text-[10px] tracking-[0.2em] transition-all border border-red-200 flex items-center justify-center gap-2 uppercase italic shadow-sm"
                                    >
                                        <PhoneOff size={16} /> Finish Intake Session
                                    </button>
                                </div>
                            </motion.div>

                            {/* RIGHT: Floating Preview & Status */}
                            <div className="flex-1 flex flex-col justify-end items-end gap-5 pb-2">

                                {/* Patient Camera Preview */}
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="aspect-[3/4] w-52 lg:w-60 rounded-[3rem] border-2 border-white/50 bg-slate-100 overflow-hidden shadow-2xl relative group"
                                >
                                    <video
                                        ref={videoPreviewRef}
                                        autoPlay
                                        muted
                                        playsInline
                                        className="w-full h-full object-cover scale-x-[-1] contrast-[1.1] brightness-[1.05]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                                    <div className="absolute bottom-6 left-6 flex items-center gap-3">
                                        <div className="p-1.5 bg-red-600 rounded-lg shadow-xl">
                                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                        </div>
                                        <span className="text-[10px] font-black text-white uppercase italic tracking-widest">
                                            Live (You)
                                        </span>
                                    </div>

                                    {isListening && (
                                        <motion.div
                                            animate={{ opacity: [0.6, 1, 0.6] }}
                                            transition={{ repeat: Infinity, duration: 1.2 }}
                                            className="absolute top-0 inset-x-0 h-1.5 bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,1)]"
                                        />
                                    )}
                                </motion.div>

                                {/* AI Agent Status Card */}
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="px-6 py-4 bg-white/80 backdrop-blur-xl rounded-[2rem] border border-slate-200 flex items-center gap-4 shadow-2xl"
                                >
                                    <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20">
                                        <Sparkles className="text-emerald-500" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
                                            Medical Intelligence
                                        </p>
                                        <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                            Autonomous Aria Core
                                        </p>
                                    </div>
                                </motion.div>
                            </div>

                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
