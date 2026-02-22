import { NextRequest, NextResponse } from "next/server";
import twilio from 'twilio';
import https from 'https';

export async function POST(req: NextRequest) {
    try {
        console.log('🚀 Starting Outbound Ultravox Voice AI Phone Call...\n');

        // ------------------------------------------------------------
        // Step 1:  Configure Twilio account and destination number
        // ------------------------------------------------------------
        const TWILIO_ACCOUNT_SID = process.env.NEXT_PUBLIC_TWILIO_ACCOUNT_SID;
        const TWILIO_AUTH_TOKEN = process.env.NEXT_PUBLIC_TWILIO_AUTH_TOKEN;
        const TWILIO_PHONE_NUMBER = process.env.NEXT_PUBLIC_TWILIO_PHONE_NUMBER;
        const DESTINATION_PHONE_NUMBER = process.env.DESTINATION_PHONE_NUMBER;

        // ------------------------------------------------------------
        // Step 2:  Configure Ultravox API key
        // ------------------------------------------------------------
        const ULTRAVOX_API_KEY = process.env.NEXT_PUBLIC_ULTRAVOX_API_KEY;
        const SYSTEM_PROMPT = `
You are Steve, a medical AI Voice Assistant for Cavista Health. 
You are speaking to Pratik Bhopi (Patient ID: 12345).

Here is Pratik's medical context:
- Age: 26
- Blood Type: O+
- Allergies: Penicillin, Dust Mites
- Medical History: Asthma (mild)
- Recent Consultations:
  * 2023-10-15: Mild concussion. Patient reported headaches and dizziness after a sports injury. Advised 48 hours of cognitive and physical rest. Prescribed Acetaminophen for pain.
  * 2023-05-22: Seasonal Allergic Rhinitis. Patient experiencing itchy eyes and sneezing. Prescribed Cetirizine 10mg daily.

Greet Pratik by name, ask him to confirm his Patient ID, summarize his latest visit, and see how he is doing today. Keep your responses concise and empathetic.
`;

        const ULTRAVOX_CALL_CONFIG = {
            systemPrompt: SYSTEM_PROMPT,
            model: 'ultravox-v0.7',
            voice: 'Mark',
            temperature: 0.3,
            firstSpeakerSettings: { user: {} },
            medium: { twilio: {} }
        };

        const requiredConfig = [
            { name: 'TWILIO_ACCOUNT_SID', value: TWILIO_ACCOUNT_SID, pattern: /^AC[a-zA-Z0-9]{32}$/ },
            { name: 'TWILIO_AUTH_TOKEN', value: TWILIO_AUTH_TOKEN, pattern: /^[a-zA-Z0-9]{32}$/ },
            { name: 'TWILIO_PHONE_NUMBER', value: TWILIO_PHONE_NUMBER, pattern: /^\+[1-9]\d{1,14}$/ },
            { name: 'DESTINATION_PHONE_NUMBER', value: DESTINATION_PHONE_NUMBER, pattern: /^\+[1-9]\d{1,14}$/ },
            { name: 'ULTRAVOX_API_KEY', value: ULTRAVOX_API_KEY, pattern: /^[a-zA-Z0-9]{8}\.[a-zA-Z0-9]{32}$/ }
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
            throw new Error("Configuration Validation Failed");
        }

        console.log('✅ Configuration validation passed!');

        // Creates the Ultravox call
        console.log('📞 Creating Ultravox call...');
        const ULTRAVOX_API_URL = 'https://api.ultravox.ai/api/calls';
        const ultravoxResponse: any = await new Promise((resolve, reject) => {
            const request = https.request(ULTRAVOX_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-API-Key': ULTRAVOX_API_KEY as string
                }
            });

            let data = '';
            request.on('response', (response) => {
                response.on('data', chunk => data += chunk);
                response.on('end', () => {
                    try {
                        const parsedData = JSON.parse(data);
                        if (response.statusCode && response.statusCode >= 200 && response.statusCode < 300) {
                            resolve(parsedData);
                        } else {
                            reject(new Error(`Ultravox API error (${response.statusCode}): ${data}`));
                        }
                    } catch (parseError) {
                        reject(new Error(`Failed to parse Ultravox response: ${data}`));
                    }
                });
            });
            request.on('error', (error) => reject(new Error(`Network error calling Ultravox: ${error.message}`)));
            request.write(JSON.stringify(ULTRAVOX_CALL_CONFIG));
            request.end();
        });

        if (!ultravoxResponse.joinUrl) {
            throw new Error('No joinUrl received from Ultravox API');
        }

        console.log('✅ Got Ultravox joinUrl:', ultravoxResponse.joinUrl);

        console.log('📱 Initiating Twilio call...');
        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

        const call = await client.calls.create({
            twiml: `<Response><Connect><Stream url="${ultravoxResponse.joinUrl}"/></Connect></Response>`,
            to: DESTINATION_PHONE_NUMBER as string,
            from: TWILIO_PHONE_NUMBER as string
        });

        console.log('🎉 Twilio outbound phone call initiated successfully!');
        console.log(`📋 Twilio Call SID: ${call.sid}`);
        console.log(`📞 Calling ${DESTINATION_PHONE_NUMBER} from ${TWILIO_PHONE_NUMBER}`);

        return NextResponse.json({
            success: true,
            message: "Call initiated successfully.",
            callSid: call.sid,
        });

    } catch (error: any) {
        console.error('💥 Error occurred:', error);
        return NextResponse.json(
            { error: error?.message || "Internal Server Error" },
            { status: 500 }
        );
    }
}
