"use client";

import React, { useEffect, useRef } from "react";

interface VideoPlayerProps {
    stream: MediaStream | null;
    muted?: boolean;
    isLocal?: boolean;
    fallbackText?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
    stream,
    muted = false,
    isLocal = false,
    fallbackText = "Waiting for video..."
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className="relative w-full h-full bg-slate-50 rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex items-center justify-center">
            {stream ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={muted}
                    className={`w-full h-full object-cover ${isLocal ? "scale-x-[-1]" : ""}`}
                />
            ) : (
                <div className="text-slate-400 font-medium flex flex-col items-center gap-3">
                    <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
                    <p>{fallbackText}</p>
                </div>
            )}

            {/* Badge container */}
            <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white text-slate-800 shadow-sm text-xs font-bold tracking-wide">
                {isLocal ? "You (Local)" : "Remote"}
            </div>
        </div>
    );
};
