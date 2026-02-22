import twilio from "twilio";

// Validates all required config vars are set based on the user's inn.js logic
function validateConfiguration() {
    const requiredConfig = [
        { name: 'NEXT_PUBLIC_TWILIO_ACCOUNT_SID', value: process.env.NEXT_PUBLIC_TWILIO_ACCOUNT_SID, pattern: /^AC[a-zA-Z0-9]{32}$/ },
        { name: 'NEXT_PUBLIC_TWILIO_AUTH_TOKEN', value: process.env.NEXT_PUBLIC_TWILIO_AUTH_TOKEN, pattern: /^[a-zA-Z0-9]{32}$/ },
        { name: 'NEXT_PUBLIC_TWILIO_PHONE_NUMBER', value: process.env.NEXT_PUBLIC_TWILIO_PHONE_NUMBER, pattern: /^\+[1-9]\d{1,14}$/ },
        { name: 'NEXT_PUBLIC_ULTRAVOX_API_KEY', value: process.env.NEXT_PUBLIC_ULTRAVOX_API_KEY, pattern: /^[a-zA-Z0-9]{8}\.[a-zA-Z0-9]{32}$/ }
    ];

    const errors: string[] = [];

    for (const config of requiredConfig) {
        if (!config.value || config.value.includes('your_') || config.value.includes('_here')) {
            errors.push(`❌ ${config.name} is not set or still contains placeholder text`);
        } else if (config.pattern && !config.pattern.test(config.value)) {
            errors.push(`❌ ${config.name} format appears invalid`);
        }
    }

    if (errors.length > 0) {
        console.error('🚨 Configuration Error(s):');
        errors.forEach(error => console.error(`   ${error}`));
        throw new Error("Voice Agent Configuration is missing or invalid. Check your terminal for details.");
    }
}

/**
 * Initiates an Ultravox call to generate the WebSocket Join URL
 */
async function createUltravoxCall(patientName: string, patientId: string) {
    const apiKey = process.env.NEXT_PUBLIC_ULTRAVOX_API_KEY;
    if (!apiKey) {
        throw new Error("Missing NEXT_PUBLIC_ULTRAVOX_API_KEY in environment variables.");
    }

    const systemPrompt = `You are Steve, a medical AI Voice Assistant for Cavista Health. You are calling a patient on the phone named ${patientName}. Ask them to confirm their Patient ID (${patientId}) and see how they are doing today. Keep your responses concise and empathetic.`;

    const config = {
        systemPrompt: systemPrompt,
        model: 'ultravox-v0.7',
        voice: 'Mark',
        temperature: 0.3,
        firstSpeakerSettings: { user: {} },     // For outgoing calls, the user will answer the call (i.e. speak first)
        medium: { twilio: {} }                  // Use twilio medium
    };

    const response = await fetch('https://api.ultravox.ai/api/calls', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-API-Key': apiKey,
        },
        body: JSON.stringify(config),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ultravox API error (${response.status}): ${errorText}`);
    }

    return response.json();
}

/**
 * Initiates an outbound phone call to the patient via Twilio,
 * connecting them immediately to the Ultravox AI agent via TwiML.
 * 
 * @param toPhoneNumber The phone number of the patient (e.g. "+1234567890")
 * @param patientName The name of the patient
 * @param patientId The ID of the patient
 * @returns The Twilio Call SID if successful
 */
export async function initiatePatientAssistanceCall(toPhoneNumber: string, patientName: string, patientId: string): Promise<string> {

    // 1. Run strict validation modeled from inn.js
    validateConfiguration();

    const accountSid = process.env.NEXT_PUBLIC_TWILIO_ACCOUNT_SID!;
    const authToken = process.env.NEXT_PUBLIC_TWILIO_AUTH_TOKEN!;
    const fromPhoneNumber = process.env.NEXT_PUBLIC_TWILIO_PHONE_NUMBER!;

    const client = twilio(accountSid, authToken);

    console.log(`[VoiceAgent] Creating Ultravox session for ${patientName}...`);
    const ultravoxResponse = await createUltravoxCall(patientName, patientId);

    if (!ultravoxResponse.joinUrl) {
        throw new Error('No joinUrl received from Ultravox API.');
    }

    console.log(`[VoiceAgent] Got Ultravox joinUrl. Initiating Twilio call from ${fromPhoneNumber} to ${toPhoneNumber}...`);

    try {
        const call = await client.calls.create({
            // Twilio calls instructions directly from this XML string, bypassing the need for an external webhook!
            twiml: `<Response><Connect><Stream url="${ultravoxResponse.joinUrl}"/></Connect></Response>`,
            to: toPhoneNumber,
            from: fromPhoneNumber,
        });

        console.log(`[VoiceAgent] Twilio Call successfully queued! Call SID: ${call.sid}`);
        return call.sid;

    } catch (error) {
        console.error("[VoiceAgent] Failed to initiate Twilio call:", error);
        throw error;
    }
}
