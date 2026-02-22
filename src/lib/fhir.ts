/**
 * FHIR Client Library for ClinAssist
 *
 * Uses the HAPI FHIR Public Test Server (R4) for demonstration.
 * In production, this would connect to Epic, Cerner, or another EHR.
 *
 * Public Server: https://hapi.fhir.org/baseR4
 * No authentication required for the public test server.
 */

const DEFAULT_FHIR_SERVER = "https://hapi.fhir.org/baseR4";

export interface FhirConnectionConfig {
    serverUrl: string;
    clientId?: string;
    clientSecret?: string;
}

export interface FhirPatientResource {
    resourceType: "Patient";
    id?: string;
    name: Array<{ family: string; given: string[]; use?: string }>;
    gender?: string;
    birthDate?: string;
    telecom?: Array<{ system: string; value: string }>;
    identifier?: Array<{ system: string; value: string }>;
}

export interface FhirConditionResource {
    resourceType: "Condition";
    id?: string;
    subject: { reference: string; display?: string };
    code: {
        coding: Array<{ system: string; code: string; display: string }>;
        text?: string;
    };
    clinicalStatus?: {
        coding: Array<{ system: string; code: string }>;
    };
    onsetDateTime?: string;
}

export interface FhirEncounterResource {
    resourceType: "Encounter";
    id?: string;
    status: string;
    class: { system: string; code: string; display: string };
    subject: { reference: string; display?: string };
    participant?: Array<{
        individual: { reference: string; display?: string };
    }>;
    period?: { start: string; end?: string };
    reasonCode?: Array<{
        coding: Array<{ system: string; code: string; display: string }>;
    }>;
    type?: Array<{
        coding: Array<{ system: string; code: string; display: string }>;
    }>;
}

export interface FhirBundleResource {
    resourceType: "Bundle";
    type: "transaction";
    entry: Array<{
        resource: FhirPatientResource | FhirConditionResource | FhirEncounterResource;
        request: { method: string; url: string };
    }>;
}

/**
 * Test the connection to a FHIR server by fetching its CapabilityStatement.
 * Returns server metadata or throws on failure.
 */
export async function testFhirConnection(
    config?: Partial<FhirConnectionConfig>
): Promise<{ serverName: string; fhirVersion: string; status: string }> {
    const serverUrl = config?.serverUrl || DEFAULT_FHIR_SERVER;

    const response = await fetch(`${serverUrl}/metadata`, {
        headers: {
            Accept: "application/fhir+json",
        },
    });

    if (!response.ok) {
        throw new Error(`FHIR server returned ${response.status}: ${response.statusText}`);
    }

    const capability = await response.json();
    return {
        serverName: capability.software?.name || capability.implementation?.description || "FHIR Server",
        fhirVersion: capability.fhirVersion || "R4",
        status: "connected",
    };
}

/**
 * Create a FHIR Patient resource from ClinAssist patient data.
 */
export function buildPatientResource(patient: {
    name: string;
    age?: number;
    email?: string;
    phone?: string;
    bloodGroup?: string;
}): FhirPatientResource {
    const nameParts = patient.name.split(" ");
    const given = nameParts.slice(0, -1);
    const family = nameParts[nameParts.length - 1] || "";

    const resource: FhirPatientResource = {
        resourceType: "Patient",
        name: [{ family, given, use: "official" }],
        telecom: [],
    };

    if (patient.email) {
        resource.telecom!.push({ system: "email", value: patient.email });
    }
    if (patient.phone) {
        resource.telecom!.push({ system: "phone", value: patient.phone });
    }
    if (patient.age) {
        const birthYear = new Date().getFullYear() - patient.age;
        resource.birthDate = `${birthYear}-01-01`;
    }
    if (patient.bloodGroup) {
        resource.identifier = [
            { system: "urn:cavista:blood-group", value: patient.bloodGroup },
        ];
    }

    return resource;
}

/**
 * Create a FHIR Condition resource from an ICD-10 code.
 */
export function buildConditionResource(
    patientRef: string,
    patientName: string,
    icdCode: string,
    description: string
): FhirConditionResource {
    return {
        resourceType: "Condition",
        subject: { reference: patientRef, display: patientName },
        code: {
            coding: [
                {
                    system: "http://hl7.org/fhir/sid/icd-10-cm",
                    code: icdCode,
                    display: description,
                },
            ],
            text: description,
        },
        clinicalStatus: {
            coding: [
                {
                    system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                    code: "active",
                },
            ],
        },
    };
}

/**
 * Create a FHIR Encounter resource from a consultation record.
 */
export function buildEncounterResource(consultation: {
    patientRef: string;
    patientName: string;
    doctorName: string;
    reason: string;
    date: string;
    type: "telehealth" | "in-person";
    icdCode?: string;
    icdDescription?: string;
}): FhirEncounterResource {
    const encounter: FhirEncounterResource = {
        resourceType: "Encounter",
        status: "finished",
        class: {
            system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
            code: consultation.type === "telehealth" ? "VR" : "AMB",
            display: consultation.type === "telehealth" ? "Virtual" : "Ambulatory",
        },
        subject: {
            reference: consultation.patientRef,
            display: consultation.patientName,
        },
        participant: [
            {
                individual: {
                    reference: "Practitioner",
                    display: consultation.doctorName,
                },
            },
        ],
        period: {
            start: consultation.date,
        },
    };

    if (consultation.icdCode) {
        encounter.reasonCode = [
            {
                coding: [
                    {
                        system: "http://hl7.org/fhir/sid/icd-10-cm",
                        code: consultation.icdCode,
                        display: consultation.icdDescription || consultation.reason,
                    },
                ],
            },
        ];
    }

    encounter.type = [
        {
            coding: [
                {
                    system: "http://snomed.info/sct",
                    code: consultation.type === "telehealth" ? "448337001" : "11429006",
                    display: consultation.type === "telehealth"
                        ? "Telemedicine consultation with patient"
                        : "Consultation",
                },
            ],
        },
    ];

    return encounter;
}

/**
 * Build a FHIR Transaction Bundle containing multiple resources.
 */
export function buildTransactionBundle(
    resources: Array<FhirPatientResource | FhirConditionResource | FhirEncounterResource>
): FhirBundleResource {
    return {
        resourceType: "Bundle",
        type: "transaction",
        entry: resources.map((resource) => ({
            resource,
            request: {
                method: "POST",
                url: resource.resourceType,
            },
        })),
    };
}

/**
 * Push a FHIR Bundle to the server.
 * Returns the server's response bundle with created resource IDs.
 */
export async function pushToFhirServer(
    bundle: FhirBundleResource,
    config?: Partial<FhirConnectionConfig>
): Promise<{ success: boolean; resourcesCreated: number; responseId?: string }> {
    const serverUrl = config?.serverUrl || DEFAULT_FHIR_SERVER;

    const response = await fetch(serverUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/fhir+json",
            Accept: "application/fhir+json",
        },
        body: JSON.stringify(bundle),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`FHIR push failed (${response.status}): ${errorText.slice(0, 200)}`);
    }

    const result = await response.json();
    return {
        success: true,
        resourcesCreated: result.entry?.length || 0,
        responseId: result.id,
    };
}

/**
 * Shorthand: Build & push a complete consultation to the FHIR server.
 * Creates Patient + Encounter + optional Condition in a single transaction.
 */
export async function syncConsultationToFhir(data: {
    patient: { name: string; age?: number; email?: string; phone?: string; bloodGroup?: string };
    doctor: string;
    reason: string;
    date: string;
    type: "telehealth" | "in-person";
    icdCode?: string;
    icdDescription?: string;
    serverUrl?: string;
}): Promise<{ success: boolean; resourcesCreated: number; responseId?: string }> {
    const patientResource = buildPatientResource(data.patient);
    const patientRef = "Patient"; // transaction-local reference

    const encounter = buildEncounterResource({
        patientRef,
        patientName: data.patient.name,
        doctorName: data.doctor,
        reason: data.reason,
        date: data.date,
        type: data.type,
        icdCode: data.icdCode,
        icdDescription: data.icdDescription,
    });

    const resources: Array<FhirPatientResource | FhirConditionResource | FhirEncounterResource> = [
        patientResource,
        encounter,
    ];

    if (data.icdCode) {
        resources.push(
            buildConditionResource(patientRef, data.patient.name, data.icdCode, data.icdDescription || data.reason)
        );
    }

    const bundle = buildTransactionBundle(resources);
    return pushToFhirServer(bundle, { serverUrl: data.serverUrl });
}
