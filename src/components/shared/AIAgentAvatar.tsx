"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Volume2 } from "lucide-react";

type AgentState = "idle" | "speaking";

interface AIAgentAvatarProps {
    state: AgentState;
    size?: "sm" | "md" | "lg" | "xl" | "full";
    className?: string;
}

export function AIAgentAvatar({ state, size = "lg", className = "" }: AIAgentAvatarProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasError, setHasError] = useState(false);

    // Map sizes to Tailwind classes
    const sizeClasses = {
        sm: "w-16 h-16",
        md: "w-32 h-32",
        lg: "w-48 h-48",
        xl: "w-64 h-64",
        full: "w-full h-full rounded-none border-none shadow-none",
    };

    // Switch to WebP assets and use img tag for animated support
    const imgPrefix = `/assets/ai-agent/aria_${state}`;
    const imgUrl = `${imgPrefix}.webp`;

    useEffect(() => {
        setHasError(false);
    }, [state]);

    return (
        <div className={`relative overflow-hidden group ${size !== 'full' ? 'rounded-3xl border-4 border-emerald-500/20 shadow-2xl' : ''} bg-emerald-50 ${sizeClasses[size]} ${className}`}>
            {/* Glow Effect */}
            <div className={`absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent transition-opacity duration-500 ${state === 'speaking' ? 'opacity-100' : 'opacity-0'}`} />

            {!hasError ? (
                <img
                    key={imgUrl}
                    src={imgUrl}
                    onError={() => setHasError(true)}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
            ) : (
                /* Fallback UI if video is missing */
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 p-4 text-center">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-3 animate-pulse">
                        <UserIcon className="text-emerald-500 w-10 h-10" />
                    </div>
                    <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">
                        Aria AI Offline
                    </p>
                    <p className="text-[8px] text-slate-500 mt-1">
                        Add aria_{state}.webp to public/assets/ai-agent/
                    </p>
                </div>
            )}

            {/* State Indicators */}
            <AnimatePresence>
                {state === "speaking" && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute bottom-3 right-3 bg-emerald-600 p-2 rounded-xl shadow-lg border border-emerald-400/30"
                    >
                        <div className="flex gap-0.5 items-end h-3">
                            <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-white rounded-full" />
                            <motion.div animate={{ height: [8, 4, 8] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} className="w-1 bg-white rounded-full" />
                            <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.2 }} className="w-1 bg-white rounded-full" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="absolute top-3 left-3 bg-white/60 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/10 shadow-sm">
                <span className="text-[8px] font-black text-emerald-800/80 uppercase tracking-tighter">AI Assistant</span>
            </div>
        </div>
    );
}

function UserIcon({ className }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    );
}
