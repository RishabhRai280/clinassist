import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";

/**
 * AI Voice Agent Tool Endpoint
 * 
 * When the AI asks the user "What is your Patient ID", the Voice Provider (Ultravox/Vapi/OpenAI) 
 * will automatically make an HTTP POST request to this URL with the extracted ID.
 * We fetch the patient's Firestore data and return it as JSON, which the AI then reads to answer questions.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { patientId } = body;

        console.log(`[VoiceAgent Tool] Request received to fetch context for patient: ${patientId}`);

        if (!patientId) {
            return NextResponse.json({
                error: "Missing patientId. Please ask the user to repeat their ID."
            }, { status: 400 });
        }

        // 1. Fetch the user's base clinical profile
        const userRef = doc(db, "users", patientId);
        const userSnap = await getDoc(userRef);

        let userData: any = null;
        let summaries: any[] = [];

        if (!userSnap.exists()) {
            console.log(`[VoiceAgent Tool] Patient ${patientId} not found in Firebase. Falling back to mock data for Pratik Bhopi.`);

            // --- FALLBACK MOCK DATA FOR DEMONSTRATION ---
            userData = {
                name: "Pratik Bhopi",
                age: 26,
                bloodType: "O+",
                allergies: "Penicillin, Dust Mites",
                medicalHistory: "Asthma (mild)"
            };

            summaries = [
                {
                    date: "2023-10-15",
                    doctor: "Dr. Emily Chen",
                    diagnosis: "Mild concussion",
                    notes: "Patient reported headaches and dizziness after a sports injury. Advised 48 hours of cognitive and physical rest. Prescribed Acetaminophen for pain."
                },
                {
                    date: "2023-05-22",
                    doctor: "Dr. Sarah Jenkins",
                    diagnosis: "Seasonal Allergic Rhinitis",
                    notes: "Patient experiencing itchy eyes and sneezing. Prescribed Cetirizine 10mg daily."
                }
            ];
        } else {
            userData = userSnap.data();

            // 2. Fetch all their past appointments to find their medical summaries and ICD codes
            const appointmentsRef = collection(db, "appointments");
            const q = query(appointmentsRef, where("patientId", "==", patientId));
            const appointmentsSnap = await getDocs(q);

            appointmentsSnap.forEach((doc) => {
                const data = doc.data();
                if (data.summary) {
                    summaries.push({
                        date: data.date,
                        doctor: data.doctorName,
                        diagnosis: data.reason,
                        notes: data.summary,
                    });
                }
            });
        }

        // 3. Assemble the Context Payload for the AI
        // This output is injected directly into the LLM's prompt mid-call.
        const agentContext = {
            patientName: userData.name,
            age: userData.age || "Unknown",
            bloodType: userData.bloodType || "Unknown",
            allergies: userData.allergies || "None reported",
            recentClinicalSummaries: summaries.length > 0 ? summaries : "No previous consultation summaries found.",
            systemInstruction: `You now have the patient's medical context. Greet ${userData.name} warmly, summarize their latest visit, and answer any questions they have about their health data. Keep your answers concise and empathetic as this is a phone call.`
        };

        return NextResponse.json(agentContext);

    } catch (error: any) {
        console.error("[VoiceAgent Tool] Error fetching patient context:", error);
        return NextResponse.json(
            { error: "Internal Server Error while querying health database." },
            { status: 500 }
        );
    }
}
