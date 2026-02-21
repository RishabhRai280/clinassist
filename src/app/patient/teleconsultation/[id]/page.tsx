"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
    Video,
    Mic,
    MicOff,
    PhoneOff,
    MessageSquare,
    User,
    Sparkles,
    Volume2,
    Activity,
    CheckCircle,
    BrainCircuit
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { getPatient } from "@/types/consultation";
import { AIAgentAvatar } from "@/components/shared/AIAgentAvatar";
import { db } from "@/lib/firebase";
import { doc, updateDoc, arrayUnion, serverTimestamp, setDoc } from "firebase/firestore";

export default function PatientTeleconsultation({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = React.use(params);
    const router = useRouter();
    const patient = getPatient(id);
    const [isJoined, setIsJoined] = useState(false);
    const [agentState, setAgentState] = useState<'idle' | 'speaking'>('idle');
    const [interimTranscript, setInterimTranscript] = useState<string>("");
    const [isListening, setIsListening] = useState(false);
    const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai', text: string }>>([]);

    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const videoPreviewRef = useRef<HTMLVideoElement>(null);
    const recognitionRef = useRef<any>(null);

    // Auto-scroll transcript
    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, interimTranscript]);

    // ── Text-to-Speech (TTS) ──
    const speak = useCallback((text: string, onEnd?: () => void) => {
        if (typeof window === "undefined") return;
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = synth.getVoices();
        const naturalVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Premium')) || voices[0];

        utterance.voice = naturalVoice;
        utterance.rate = 0.95;

        utterance.onstart = () => setAgentState('speaking');
        utterance.onend = () => {
            setAgentState('idle');
            if (onEnd) onEnd();
        };

        synth.speak(utterance);
    }, []);

    // ── Speech-to-Text (STT) ──
    const startListening = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    setMessages((prev: any) => [...prev, { role: 'user', text: transcript }]);
                    setInterimTranscript("");
                    recognition.stop();
                    processAIResponse(transcript);
                } else {
                    interim += transcript;
                }
            }
            setInterimTranscript(interim);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;
        recognition.start();
    }, []);

    const processAIResponse = async (userText: string) => {
        try {
            const res = await fetch('http://localhost:8000/api/health-companion/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ patient_id: id, message: userText })
            });
            const data = await res.json();
            const aiText = data.message || "I've noted that down. Can you tell me more about how you're feeling?";

            setMessages((prev: any) => [...prev, { role: 'ai', text: aiText }]);
            speak(aiText, () => {
                setTimeout(startListening, 500);
            });

            const sessionRef = doc(db, "active-ai-consultations", id);
            await setDoc(sessionRef, {
                patientId: id,
                patientName: patient.name,
                lastMessage: aiText,
                transcript: arrayUnion(
                    { role: 'user', text: userText, timestamp: new Date().toISOString() },
                    { role: 'ai', text: aiText, timestamp: new Date().toISOString() }
                ),
                status: "active",
                updatedAt: serverTimestamp()
            }, { merge: true });

        } catch (err) {
            speak("I'm connecting to my medical knowledge base, just a moment.");
        }
    };

    const handleJoin = async () => {
        setIsJoined(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            if (videoPreviewRef.current) {
                videoPreviewRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera access denied", err);
        }

        speak(`Hello ${patient.name.split(' ')[0]}, I am Aria, your AI Clinical Assistant. Dr. Sakshi Deshmukh has assigned me to perform your initial intake. How are you feeling today?`, () => {
            startListening();
        });
    };

    useEffect(() => {
        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
            window.speechSynthesis.cancel();
        };
    }, []);

    return (
        <div className="h-full bg-slate-950 text-white flex flex-col overflow-hidden relative">
            {/* Header Overlay */}
            <div className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-50 bg-gradient-to-b from-slate-950 via-slate-950/40 to-transparent">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/20">
                        <Video size={24} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tight text-white uppercase italic">AI Video Call</h1>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-[10px] text-emerald-400 font-black uppercase tracking-[0.2em]">Secure AI Protocol Active</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] items-center gap-2 font-black text-slate-400 uppercase tracking-widest flex justify-end">
                            AI Assistant Aria
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        </p>
                        <p className="text-[12px] text-white font-black uppercase italic tracking-tighter mt-0.5">Autonomous Session</p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 relative flex overflow-hidden">
                {!isJoined ? (
                    <div className="flex-1 flex items-center justify-center p-6 relative z-10 bg-slate-950">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-md w-full bg-slate-900 p-10 rounded-[3rem] border border-white/10 shadow-3xl text-center"
                        >
                            <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-emerald-400 border border-emerald-500/10">
                                <Activity size={48} className="animate-pulse" />
                            </div>
                            <h2 className="text-3xl font-black text-white mb-4 tracking-tighter italic">AI VIDEO CALL</h2>
                            <p className="text-slate-400 text-sm mb-12 leading-relaxed font-bold uppercase tracking-wide">
                                aria will analyze your vitals and intake data in real-time. ensure your camera is clear.
                            </p>

                            <div className="space-y-4">
                                <button
                                    onClick={handleJoin}
                                    className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black transition-all shadow-2xl shadow-emerald-600/30 active:scale-95 flex items-center justify-center gap-3 text-lg uppercase italic tracking-widest"
                                >
                                    Join Room
                                </button>
                                <button
                                    onClick={() => router.back()}
                                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl font-bold transition-all border border-white/5"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </div>
                ) : (
                    <div className="w-full h-full relative flex overflow-hidden bg-black">
                        {/* THE AI AGENT (BACKGROUND/CENTER-RIGHT) */}
                        <div className="absolute inset-0 z-0">
                            <AIAgentAvatar state={agentState} size="full" className="brightness-90 contrast-110" />
                            {/* Layered Overlays for proper visibility */}
                            <div className="absolute inset-0 bg-slate-900/10" />
                            <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-slate-950 via-slate-950/60 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950 to-transparent" />
                        </div>

                        {/* Interactive UI Overlays */}
                        <div className="flex-1 relative z-10 flex flex-col md:flex-row p-8 pt-32 gap-8 items-stretch">

                            {/* LEFT SIDE: TRANSCRIPTION PANEL (User Focus) */}
                            <motion.div
                                initial={{ x: -40, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                className="w-full md:w-[420px] bg-slate-950/40 backdrop-blur-3xl rounded-[3rem] border border-white/10 flex flex-col overflow-hidden shadow-2xl"
                            >
                                <div className="p-6 pb-2 flex items-center justify-between border-b border-white/5 bg-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                                            <BrainCircuit className="text-white" size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Clinical Data Feed</p>
                                            <p className="text-xs font-black text-white uppercase italic">Live Transcription</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 bg-red-500/20 px-3 py-1 rounded-full border border-red-500/20">
                                        <Activity className="text-red-500 animate-pulse" size={12} />
                                        <span className="text-[9px] font-black text-red-500 uppercase tracking-tighter">Syncing</span>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar-dark">
                                    {messages.length === 0 && !interimTranscript && (
                                        <div className="h-full flex flex-col items-center justify-center text-center opacity-30 text-white p-12">
                                            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                                                <MessageSquare size={24} />
                                            </div>
                                            <p className="text-[10px] font-black uppercase tracking-widest leading-loose">Aria is listening for your symptoms...</p>
                                        </div>
                                    )}

                                    {messages.map((msg, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                                        >
                                            <div className="flex items-center gap-2 mb-2 px-1">
                                                {msg.role !== 'user' && <div className="w-1 h-1 bg-emerald-500 rounded-full" />}
                                                <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${msg.role === 'user' ? 'text-blue-400' : 'text-emerald-400'}`}>
                                                    {msg.role === 'user' ? 'You' : 'Aria'}
                                                </span>
                                                {msg.role === 'user' && <div className="w-1 h-1 bg-blue-500 rounded-full" />}
                                            </div>
                                            <div className={`px-5 py-4 rounded-3xl text-sm leading-relaxed max-w-[90%] shadow-xl font-medium ${msg.role === 'user'
                                                ? 'bg-blue-600/20 border border-blue-400/20 text-blue-50 rounded-tr-none'
                                                : 'bg-white/5 border border-white/10 text-emerald-50 rounded-tl-none backdrop-blur-md'
                                                }`}>
                                                {msg.text}
                                            </div>
                                        </motion.div>
                                    ))}

                                    {interimTranscript && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex flex-col items-end pb-4"
                                        >
                                            <span className="text-[8px] font-black text-blue-400 uppercase mb-2 tracking-widest px-2 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
                                                Processing Audio
                                            </span>
                                            <div className="px-5 py-4 rounded-3xl rounded-tr-none text-sm bg-blue-600/10 border border-blue-500/20 text-blue-100 italic shadow-2xl backdrop-blur-sm">
                                                {interimTranscript}
                                            </div>
                                        </motion.div>
                                    )}
                                    <div ref={transcriptEndRef} />
                                </div>

                                <div className="p-6 bg-white/5 border-t border-white/5">
                                    <button
                                        onClick={() => router.push('/patient')}
                                        className="w-full py-4 bg-red-600/10 hover:bg-red-600 hover:text-white text-red-500 rounded-2xl font-black text-[11px] tracking-[0.2em] transition-all border border-red-500/20 flex items-center justify-center gap-2 uppercase italic"
                                    >
                                        <PhoneOff size={16} /> Disconnect Call
                                    </button>
                                </div>
                            </motion.div>

                            {/* RIGHT SIDE: Immersive space with floating patient preview */}
                            <div className="flex-1 flex flex-col justify-end items-end gap-6 pb-4">
                                {/* Floating Patient Video */}
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="aspect-[4/5] w-64 rounded-[3rem] border-2 border-white/20 bg-slate-900 overflow-hidden shadow-2xl relative group"
                                >
                                    <video
                                        ref={videoPreviewRef}
                                        autoPlay
                                        muted
                                        playsInline
                                        className="w-full h-full object-cover scale-x-[-1] brightness-125"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                                    <div className="absolute bottom-6 left-6 flex items-center gap-3">
                                        <div className="p-2 bg-red-600 rounded-lg shadow-lg">
                                            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                        </div>
                                        <span className="text-xs font-black text-white uppercase italic tracking-widest">You (Live)</span>
                                    </div>

                                    {isListening && (
                                        <motion.div
                                            animate={{ opacity: [0.4, 0.8, 0.4] }}
                                            transition={{ repeat: Infinity, duration: 1.5 }}
                                            className="absolute top-0 inset-x-0 h-1 bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,1)]"
                                        />
                                    )}
                                </motion.div>

                                {/* AI STATUS CARD */}
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="px-6 py-4 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 flex items-center gap-4 shadow-2xl"
                                >
                                    <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
                                        <Sparkles className="text-emerald-400" size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Aria Intelligence</p>
                                        <p className="text-xs font-black text-white/80 uppercase">Autonomous Diagnosis Mode</p>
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
