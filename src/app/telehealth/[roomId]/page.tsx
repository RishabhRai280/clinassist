"use client";

import React, { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { VideoPlayer } from "@/components/telehealth/VideoPlayer";
import { useWebRTC } from "@/hooks/useWebRTC";
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, Activity, ClipboardList } from "lucide-react";
import { deleteRoom } from "@/lib/webrtc-signaling";

export default function TelehealthRoom() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();

    const roomId = params.roomId as string;
    const isInitiator = searchParams.get("role") === "doctor";

    const { localStream, remoteStream, error, toggleCamera, toggleMic, createdRoomId, isEnded, startCall } = useWebRTC(
        isInitiator ? undefined : roomId,
        isInitiator
    );

    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [hasJoined, setHasJoined] = useState(false);

    const handleToggleMic = () => {
        toggleMic();
        setIsMuted(!isMuted);
    };

    const handleToggleVideo = () => {
        toggleCamera();
        setIsVideoOff(!isVideoOff);
    };

    const handleEndCall = async () => {
        // Mark room as ended in Firebase
        try {
            if (roomId) await deleteRoom(roomId);
        } catch (e) {
            console.error("Failed to delete room", e);
        }

        // Navigate back to the respective destination based on role
        if (isInitiator) {
            router.push("/doctor/appointments");
        } else {
            router.push("/patient/appointments");
        }
    };

    if (!hasJoined) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 text-center">
                <div className="bg-white border border-slate-100 p-10 rounded-3xl max-w-md shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500"></div>
                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <VideoIcon size={40} />
                    </div>
                    <h2 className="text-3xl font-black mb-3 text-slate-900 tracking-tight">Ready to join?</h2>
                    <p className="text-slate-500 mb-8 font-medium">You are about to enter a secure telehealth room. Your browser will request camera and microphone permissions.</p>

                    <button
                        onClick={() => {
                            setHasJoined(true);
                            startCall();
                        }}
                        className="w-full py-4 bg-blue-600 rounded-2xl font-bold text-lg text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                    >
                        Join Consultation
                    </button>
                    <button
                        onClick={() => router.push(isInitiator ? "/doctor/appointments" : "/patient/appointments")}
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

    if (error) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-center">
                <div className="bg-red-50 border border-red-200 text-slate-900 p-8 rounded-3xl max-w-md shadow-xl">
                    <p className="font-bold text-red-600 mb-2 text-xl">Camera Access Denied</p>
                    <p className="text-sm text-slate-600 mb-6">{error}</p>
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => startCall()} className="px-6 py-3 bg-red-600 text-white hover:bg-red-700 rounded-xl font-bold transition-colors">Try Again</button>
                        <button onClick={() => router.push(isInitiator ? "/doctor/appointments" : "/patient/appointments")} className="px-6 py-3 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl font-bold transition-colors">Go Back</button>
                    </div>
                </div>
            </div>
        );
    }

    // If Doctor initiated, and the room is just created, we need to show the new Room ID
    const activeRoomId = isInitiator ? createdRoomId : roomId;

    if (isEnded) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-center">
                <div className="bg-white border border-slate-100 text-slate-900 p-8 rounded-3xl max-w-md shadow-xl">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <PhoneOff size={32} />
                    </div>
                    <h2 className="text-2xl font-black mb-2 tracking-tight">Call Ended</h2>
                    <p className="text-slate-500 mb-8 font-medium">The other participant has left the consultation.</p>
                    <button
                        onClick={() => router.push(isInitiator ? "/doctor/appointments" : "/patient/appointments")}
                        className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-[1400px] mx-auto h-[calc(100vh-4rem)] flex gap-6">

                {/* Left Column: Video Grids */}
                <div className="flex-1 flex flex-col gap-6 h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between bg-white border border-slate-100 shadow-sm p-4 rounded-3xl">
                        <div>
                            <h1 className="text-slate-900 font-black text-xl tracking-tight">Virtual Consultation</h1>
                            <p className="text-slate-500 text-sm font-medium">
                                {isInitiator ? "Doctor View" : "Patient View"} • Room: <span className="text-blue-600">{activeRoomId || 'Connecting...'}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-emerald-600 text-sm font-bold uppercase tracking-widest hidden sm:block">Secure Session</span>
                        </div>
                    </div>

                    {/* Videos Container */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 h-full relative">
                        {/* Remote Video (Full size on mobile, side-by-side on desktop) */}
                        <div className="h-full">
                            <VideoPlayer
                                stream={remoteStream}
                                fallbackText="Waiting for other participant to join..."
                            />
                        </div>

                        {/* Local Video */}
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
                            className={`p-4 rounded-full transition-all shadow-md ${isMuted ? 'bg-red-500 text-white shadow-red-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                            {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                        </button>
                        <button
                            onClick={handleToggleVideo}
                            className={`p-4 rounded-full transition-all shadow-md ${isVideoOff ? 'bg-red-500 text-white shadow-red-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                            {isVideoOff ? <VideoOff size={24} /> : <VideoIcon size={24} />}
                        </button>
                        <button
                            onClick={handleEndCall}
                            className="px-8 py-4 bg-red-600 text-white font-bold rounded-full hover:bg-red-700 transition-all flex items-center gap-2 shadow-lg shadow-red-200"
                        >
                            <PhoneOff size={20} />
                            <span className="hidden sm:inline">End Call</span>
                        </button>
                    </div>
                </div>

                {/* Right Column: Health Summary Pane (Only visible on large screens) */}
                <div className="hidden lg:flex w-96 flex-col gap-6 h-full">
                    <div className="flex-1 bg-white border border-slate-100 shadow-sm rounded-3xl p-6 overflow-y-auto custom-scrollbar">

                        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                                <ClipboardList size={24} />
                            </div>
                            <div>
                                <h2 className="text-slate-900 font-black text-lg">Health Context</h2>
                                <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Live Summary</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Mock Patient Vitals Snippet */}
                            <div>
                                <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Activity size={16} /> Latest Vitals
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        <span className="text-slate-600 font-medium">Blood Pressure</span>
                                        <span className="text-emerald-600 font-bold">120/80</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        <span className="text-slate-600 font-medium">Heart Rate</span>
                                        <span className="text-slate-900 font-bold">72 BPM</span>
                                    </div>
                                </div>
                            </div>

                            {/* Active Conditions */}
                            <div>
                                <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-3">Active Conditions (ICD-10)</h3>
                                <div className="space-y-3">
                                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-slate-800 font-bold">Hypertension</span>
                                            <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-0.5 rounded uppercase">I10</span>
                                        </div>
                                        <p className="text-slate-500 text-xs">Essential (primary) hypertension</p>
                                    </div>
                                </div>
                            </div>

                            {/* Physician Notes */}
                            <div>
                                <h3 className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-3">AI Scribe Snippet</h3>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 border-l-4 border-l-purple-500">
                                    <p className="text-slate-700 text-sm leading-relaxed font-medium">
                                        Patient presents for routine telehealth follow-up regarding hypertension management. Home BP logs indicate stable readings. Medication adherence reported.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
