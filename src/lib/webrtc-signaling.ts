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
 * Dynamically Joins or Creates a WebRTC room based on whether an Offer already exists.
 * This solves the "who clicks join first" race condition.
 */
export async function joinOrCreateRoom(roomId: string, peerConnection: RTCPeerConnection) {
    const roomRef = doc(db, "telehealth_rooms", roomId);
    const roomSnapshot = await getDoc(roomRef);

    const isCreator = !roomSnapshot.exists() || !roomSnapshot.data()?.offer;

    if (isCreator) {
        // --- WE ARE THE CREATOR (Joined First) ---
        console.log("Joined first! Creating room offer...");

        // 1. Listen for local ICE candidates and save to Firestore
        const creatorCandidates = collection(roomRef, "creatorCandidates");
        peerConnection.addEventListener("icecandidate", (event) => {
            if (event.candidate) {
                addDoc(creatorCandidates, event.candidate.toJSON());
            }
        });

        // 2. Create an Offer and save to Firestore
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        await setDoc(roomRef, {
            offer: { type: offer.type, sdp: offer.sdp },
        });

        // 3. Listen for the remote Answer from the Joiner
        onSnapshot(roomRef, async (snapshot) => {
            const data = snapshot.data();
            if (!peerConnection.currentRemoteDescription && data?.answer?.type) {
                try {
                    console.log("Found answer! Applying remote description...");
                    const rtcSessionDescription = new RTCSessionDescription(data.answer);
                    await peerConnection.setRemoteDescription(rtcSessionDescription);
                } catch (e) {
                    console.error("Failed to set remote description from answer", e);
                }
            }
        });

        // 4. Listen for remote ICE candidates from the Joiner
        const joinerCandidates = collection(roomRef, "joinerCandidates");
        onSnapshot(joinerCandidates, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === "added") {
                    peerConnection.addIceCandidate(new RTCIceCandidate(change.doc.data()));
                }
            });
        });

    } else {
        // --- WE ARE THE JOINER (Joined Second) ---
        console.log("Joined second! Found existing room offer...");

        // 1. Listen for local ICE candidates and save to Firestore
        const joinerCandidates = collection(roomRef, "joinerCandidates");
        peerConnection.addEventListener("icecandidate", (event) => {
            if (event.candidate) {
                addDoc(joinerCandidates, event.candidate.toJSON());
            }
        });

        // 2. Set remote description from the Creator's existing Offer
        const data = roomSnapshot.data();
        const offer = data?.offer;
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));

        // 3. Create an Answer and save to Firestore
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        await updateDoc(roomRef, {
            answer: { type: answer.type, sdp: answer.sdp },
        });

        // 4. Listen for remote ICE candidates from the Creator
        const creatorCandidates = collection(roomRef, "creatorCandidates");
        onSnapshot(creatorCandidates, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === "added") {
                    peerConnection.addIceCandidate(new RTCIceCandidate(change.doc.data()));
                }
            });
        });
    }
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
