import { useState, useEffect, useRef } from "react";
import { createRoomById, joinRoomById } from "@/lib/webrtc-signaling";

// STUN servers from Google (free and public)
const configuration = {
    iceServers: [
        {
            urls: ["stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"],
        },
    ],
    iceCandidatePoolSize: 10,
};

export const useWebRTC = (roomId?: string, isInitiator: boolean = false) => {
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const [createdRoomId, setCreatedRoomId] = useState<string | null>(null);
    const [isEnded, setIsEnded] = useState(false);

    // We keep a ref to unsubscribe to call it on unmount
    const unsubscribeSnapshotRef = useRef<(() => void) | null>(null);

    const startCall = async () => {
        try {
            // Check for secure context first
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error("SecureContext");
            }

            // Request Camera and Mic synchronously from the gesture
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });

            setLocalStream(stream);
            setError(null);

            // Initialize Peer Connection
            const pc = new RTCPeerConnection(configuration);
            peerConnectionRef.current = pc;

            // Add local tracks to Peer Connection
            stream.getTracks().forEach((track) => {
                pc.addTrack(track, stream);
            });

            // Listen for remote tracks
            const remoteMediaStream = new MediaStream();
            setRemoteStream(remoteMediaStream);

            pc.addEventListener("track", (event) => {
                event.streams[0].getTracks().forEach((track) => {
                    remoteMediaStream.addTrack(track);
                });
            });

            // WebRTC Signaling via Firebase
            if (isInitiator && roomId) {
                await createRoomById(roomId, pc);
                setCreatedRoomId(roomId);
            } else if (roomId) {
                await joinRoomById(roomId, pc);
            }

            // Listen for room being ended
            if (roomId) {
                const { doc, onSnapshot } = await import("firebase/firestore");
                const { db } = await import("@/lib/firebase");
                const roomRef = doc(db, "telehealth_rooms", roomId);
                unsubscribeSnapshotRef.current = onSnapshot(roomRef, (snapshot) => {
                    if (snapshot.exists() && snapshot.data().ended) {
                        setIsEnded(true);
                    }
                });
            }

        } catch (err: any) {
            console.error("Error accessing media devices or setting up WebRTC:", err);
            if (err.message === "SecureContext") {
                setError("Camera requires a secure connection. Please use localhost or HTTPS (Network IPs over HTTP are blocked by browsers).");
            } else if (err.name === "NotAllowedError") {
                setError("Camera access denied. Please click the lock icon in your URL bar, allow camera permissions, and refresh.");
            } else {
                setError("Could not access Camera/Microphone. Please check permissions or device connection.");
            }
        }
    };

    useEffect(() => {
        // We only handle cleanup here
        return () => {
            if (unsubscribeSnapshotRef.current) {
                unsubscribeSnapshotRef.current();
            }
            if (localStream) {
                localStream.getTracks().forEach((track) => track.stop());
            }
            if (peerConnectionRef.current) {
                peerConnectionRef.current.close();
            }
        };
    }, [localStream]);

    const toggleCamera = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
        }
    };

    const toggleMic = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
        }
    };

    return { localStream, remoteStream, error, createdRoomId, toggleCamera, toggleMic, isEnded, startCall };
};
