import { db } from "./firebase";
import {
    collection,
    doc,
    setDoc,
    addDoc,
    getDoc,
    onSnapshot,
    updateDoc,
} from "firebase/firestore";

// Helper to handle WebRTC signaling via Firestore Rooms

/**
 * Creates a new WebRTC room (Doctor side)
 */

export async function createRoomById(roomId: string, peerConnection: RTCPeerConnection) {
    const roomRef = doc(db, "telehealth_rooms", roomId);

    // Listen for local ICE candidates and save to Firestore
    const callerCandidatesCollection = collection(roomRef, "callerCandidates");
    peerConnection.addEventListener("icecandidate", (event) => {
        if (event.candidate) {
            addDoc(callerCandidatesCollection, event.candidate.toJSON());
        }
    });

    // Create an Offer
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    const roomWithOffer = {
        offer: {
            type: offer.type,
            sdp: offer.sdp,
        },
    };
    await setDoc(roomRef, roomWithOffer);

    // Listen for remote answer
    onSnapshot(roomRef, async (snapshot) => {
        const data = snapshot.data();
        if (!peerConnection.currentRemoteDescription && data?.answer) {
            const rtcSessionDescription = new RTCSessionDescription(data.answer);
            await peerConnection.setRemoteDescription(rtcSessionDescription);
        }
    });

    // Listen for remote ICE candidates
    const calleeCandidatesCollection = collection(roomRef, "calleeCandidates");
    onSnapshot(calleeCandidatesCollection, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
            if (change.type === "added") {
                const data = change.doc.data();
                peerConnection.addIceCandidate(new RTCIceCandidate(data));
            }
        });
    });
}

/**
 * Joins an existing WebRTC room (Patient side)
 */
export async function joinRoomById(roomId: string, peerConnection: RTCPeerConnection) {
    const roomRef = doc(db, "telehealth_rooms", roomId);
    const roomSnapshot = await getDoc(roomRef);

    if (!roomSnapshot.exists()) {
        throw new Error("Room not found");
    }

    // Listen for local ICE candidates and save to Firestore
    const calleeCandidatesCollection = collection(roomRef, "calleeCandidates");
    peerConnection.addEventListener("icecandidate", (event) => {
        if (event.candidate) {
            addDoc(calleeCandidatesCollection, event.candidate.toJSON());
        }
    });

    // Set remote description from existing Offer
    const offer = roomSnapshot.data().offer;
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));

    // Create Answer
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);

    const roomWithAnswer = {
        answer: {
            type: answer.type,
            sdp: answer.sdp,
        },
    };
    await updateDoc(roomRef, roomWithAnswer);

    // Listen for caller ICE candidates
    const callerCandidatesCollection = collection(roomRef, "callerCandidates");
    onSnapshot(callerCandidatesCollection, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
            if (change.type === "added") {
                const data = change.doc.data();
                peerConnection.addIceCandidate(new RTCIceCandidate(data));
            }
        });
    });
}

/**
 * Cleanup room from Firestore (optional, depends on auth/rules)
 */
export async function deleteRoom(roomId: string) {
    // In a robust app, we should also delete subcollections first
    // Note: Firestore doesn't automatically delete subcollections
    // Here we just clear the main document for demo simplicity
    const roomRef = doc(db, "telehealth_rooms", roomId);
    await setDoc(roomRef, { ended: true }, { merge: true });
}
