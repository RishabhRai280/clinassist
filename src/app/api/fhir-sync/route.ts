import { NextRequest, NextResponse } from "next/server";
import {
    testFhirConnection,
    syncConsultationToFhir,
    buildPatientResource,
    buildTransactionBundle,
    pushToFhirServer,
} from "@/lib/fhir";

/**
 * POST /api/fhir-sync
 *
 * Accepts one of two action types:
 * - action: "test"   — Tests the FHIR server connection
 * - action: "sync"   — Pushes consultation data to the FHIR server
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { action, serverUrl } = body;

        if (action === "test") {
            // Test FHIR server connectivity
            const result = await testFhirConnection({ serverUrl });
            return NextResponse.json({
                success: true,
                ...result,
            });
        }

        if (action === "sync") {
            const { patient, doctor, reason, date, type, icdCode, icdDescription } = body;

            if (!patient?.name || !doctor || !reason) {
                return NextResponse.json(
                    { success: false, error: "Missing required fields: patient.name, doctor, reason" },
                    { status: 400 }
                );
            }

            const result = await syncConsultationToFhir({
                patient,
                doctor,
                reason,
                date: date || new Date().toISOString().split("T")[0],
                type: type || "in-person",
                icdCode,
                icdDescription,
                serverUrl,
            });

            return NextResponse.json({
                success: true,
                resourcesCreated: result.resourcesCreated,
                responseId: result.responseId,
                server: serverUrl || "https://hapi.fhir.org/baseR4",
            });
        }

        return NextResponse.json(
            { success: false, error: "Invalid action. Use 'test' or 'sync'." },
            { status: 400 }
        );
    } catch (error: any) {
        console.error("[FHIR Sync API] Error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error.message || "Internal server error during FHIR operation",
            },
            { status: 500 }
        );
    }
}
