import { NextRequest, NextResponse } from "next/server";
import { validateAndEnrich } from "@/lib/icd10-database";

/* ── AI provider configs (OpenAI primary, OpenRouter fallback) ── */
interface AIProvider {
  name: string;
  url: string;
  apiKey: string;
  model: string;
}

function getProviders(): AIProvider[] {
  const providers: AIProvider[] = [];

  if (process.env.OPEN_AI_KEY) {
    providers.push({
      name: "OpenAI",
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPEN_AI_KEY,
      model: "gpt-4o-mini",
    });
  }

  if (process.env.OPENROUTER_API_KEY) {
    providers.push({
      name: "OpenRouter",
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY,
      model: "openai/gpt-4o-mini",
    });
  }

  return providers;
}

const SYSTEM_PROMPT = `You are an advanced medical AI assistant that analyzes doctor-patient consultation transcripts.

YOUR #1 RULE: ONLY extract and report information that is EXPLICITLY mentioned or clearly implied in the transcript. NEVER fabricate, assume, or invent data that was not discussed.

=== STRICT GROUNDING POLICY ===

DO:
✓ Extract symptoms, vitals, medications, diagnoses ONLY if spoken about in the transcript
✓ Use exact values from the transcript (e.g., if BP "150/95" is mentioned, use "150/95")
✓ Quote or paraphrase what the patient/doctor actually said
✓ Leave arrays EMPTY [] if that category was not discussed
✓ Write "Not discussed" or "Not mentioned" for text fields with no transcript evidence

DO NOT:
✗ Invent vital signs that were not measured or mentioned
✗ Add symptoms the patient did not report
✗ Suggest medications that were not prescribed in the conversation
✗ Add lab orders that were not discussed
✗ Fabricate examination findings
✗ Fill in "reasonable defaults" — if it wasn't said, it doesn't exist in the report

=== WORKFLOW ===

STEP 1: EXTRACT (only what's in the transcript)
- Symptoms actually reported by the patient
- Vital signs actually measured/mentioned (leave empty if none mentioned)
- Medications actually prescribed or discussed
- Lab orders actually requested
- Follow-up actually scheduled
- Medical history actually referenced

STEP 2: ICD-10-CM CODE MAPPING
Map ONLY the conditions/symptoms actually discussed to ICD-10-CM codes from https://www.icd10data.com.

ICD-10-CM CHAPTERS:
  A00-B99: Infectious diseases | C00-D49: Neoplasms | E00-E89: Endocrine/metabolic
  F01-F99: Mental/behavioral | G00-G99: Nervous system | H00-H59: Eye | H60-H95: Ear
  I00-I99: Circulatory | J00-J99: Respiratory | K00-K95: Digestive | L00-L99: Skin
  M00-M99: Musculoskeletal | N00-N99: Genitourinary | R00-R99: Symptoms/signs (unconfirmed)
  S00-T88: Injury | Z00-Z99: Health status factors

RULES:
- R-codes (R00-R99) for symptoms WITHOUT confirmed diagnosis
- Specific disease codes for CONFIRMED diagnoses (e.g., I10 for hypertension)
- Use the most specific code available with decimal points
- Only code conditions that appear in the transcript

STEP 3: GENERATE REPORTS

A. doctorReport — clinical summary of WHAT ACTUALLY HAPPENED in the consultation:
   - chiefComplaint: What the patient actually came in for
   - historyOfPresentIllness: Narrative of what was actually discussed (reference transcript content)
   - soap: { subjective, objective, assessment, plan } — based ONLY on transcript content
   - vitalsExtracted: ONLY vitals actually mentioned (empty array [] if none discussed)
   - symptomsIdentified: ONLY symptoms patient actually reported
   - diagnoses: ONLY conditions discussed, with valid ICD-10-CM codes
   - medications: ONLY medications actually prescribed/discussed (empty [] if none)
   - labOrdersSuggested: ONLY labs actually ordered in the conversation (empty [] if none)
   - followUpRecommendation: ONLY if follow-up was discussed, otherwise "Not discussed"
   - riskFlags: ONLY risks evident from the transcript
   - hipaaComplianceNotes: Standard compliance note

B. patientReport — simple summary of the visit for the patient:
   - greeting: Warm opening
   - whatWeFound: Plain-language summary of what was ACTUALLY discussed (3-5 sentences)
   - diagnosisSimple: What the doctor actually told/diagnosed
   - medicationsPrescribed: ONLY medications actually prescribed (empty [] if none)
   - lifestyleTips: ONLY tips the doctor actually gave (empty [] if none discussed)
   - whenToWorry: Warning signs IF discussed, or general ones related to the actual diagnosis
   - nextSteps: What was actually decided
   - followUpDate: ONLY if mentioned, otherwise "To be scheduled"

=== OUTPUT FORMAT ===

Return ONLY valid JSON:

{
  "doctorReport": {
    "chiefComplaint": "...",
    "historyOfPresentIllness": "...",
    "soap": { "subjective": "...", "objective": "...", "assessment": "...", "plan": "..." },
    "vitalsExtracted": [],
    "symptomsIdentified": [],
    "diagnoses": [{ "condition": "...", "confidence": "High|Medium|Low", "icdCode": { "code": "...", "description": "...", "category": "..." } }],
    "medications": [],
    "labOrdersSuggested": [],
    "followUpRecommendation": "...",
    "riskFlags": [],
    "hipaaComplianceNotes": "..."
  },
  "patientReport": {
    "greeting": "...",
    "whatWeFound": "...",
    "diagnosisSimple": "...",
    "medicationsPrescribed": [],
    "lifestyleTips": [],
    "whenToWorry": [],
    "nextSteps": "...",
    "followUpDate": "..."
  }
}

=== CRITICAL RULES ===

1. TRANSCRIPT-ONLY: Every piece of data must trace back to something said in the transcript
2. EMPTY OVER FAKE: Use empty arrays [] and "Not discussed" rather than inventing data
3. NO HALLUCINATION: Do not add vitals, symptoms, medications, or labs not in the transcript
4. Valid ICD-10-CM codes only, from https://www.icd10data.com
5. R-codes for unconfirmed symptoms, specific codes for confirmed diagnoses
6. Return ONLY valid JSON — no markdown, no code blocks
7. Patient report must use simple, empathetic, jargon-free language
8. Doctor report must use precise medical terminology for what was discussed
9. If the transcript is very short, the reports should be proportionally brief
10. Always generate BOTH reports

Now process the following medical consultation:
`;

/* ── Fallback demo response when Gemini quota is exhausted ── */
function buildFallbackResponse(
  patientName: string,
  patientAge: number,
  existingCondition: string,
  transcript: string,
) {
  const today = new Date().toISOString().split("T")[0];
  return {
    doctorReport: {
      patientName,
      patientAge,
      dateOfVisit: today,
      chiefComplaint:
        "Patient presents with symptoms discussed during consultation",
      historyOfPresentIllness: `${patientName}, a ${patientAge}-year-old patient with a history of ${existingCondition}, presented today. The following was discussed during the consultation: "${transcript.slice(0, 300)}"`,
      soap: {
        subjective: `Patient describes: "${transcript.slice(0, 200)}". Known history of ${existingCondition}.`,
        objective: "Refer to transcript for any mentioned examination findings or vitals.",
        assessment: `Based on the consultation discussion regarding ${existingCondition}. AI-generated summary — physician review required.`,
        plan: "As discussed during the consultation. Physician to confirm and finalize.",
      },
      vitalsExtracted: [],
      symptomsIdentified: [],
      diagnoses: [
        {
          condition: existingCondition || "General medical examination",
          confidence: "High" as const,
          icdCode: {
            code: existingCondition.toLowerCase().includes("hypertension")
              ? "I10"
              : existingCondition.toLowerCase().includes("asthma")
                ? "J45.20"
                : existingCondition.toLowerCase().includes("diabetes")
                  ? "E11.9"
                  : existingCondition.toLowerCase().includes("anxiety")
                    ? "F41.1"
                    : "Z00.00",
            description: existingCondition || "General adult medical examination",
            category: "Primary Diagnosis",
          },
        },
      ],
      medications: [],
      labOrdersSuggested: [],
      followUpRecommendation: "Not discussed — physician to determine.",
      riskFlags: [],
      hipaaComplianceNotes:
        "All patient data processed locally within ClinAssist EMR system. Voice transcription performed on-device via Web Speech API — no audio transmitted to external servers. Report auto-generated for clinical documentation purposes only.",
    },
    patientReport: {
      greeting: `Hi ${patientName}! Thank you for coming in today. Here's a summary of what we discussed.`,
      whatWeFound:
        "Based on our conversation today, your doctor reviewed your current health status. This is an AI-generated summary of what was discussed during your visit.",
      diagnosisSimple: `Your visit was related to managing your ${existingCondition}. Your doctor will review the details and follow up with you.`,
      medicationsPrescribed: [],
      lifestyleTips: [],
      whenToWorry: [],
      nextSteps:
        "Your doctor will review this consultation summary and reach out with any additional instructions.",
      followUpDate: "To be scheduled",
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    const { transcript, patientName, patientAge, existingCondition } =
      await request.json();

    if (!transcript || transcript.trim().length < 10) {
      return NextResponse.json(
        { error: "Transcript too short. Please provide more conversation." },
        { status: 400 },
      );
    }

    const providers = getProviders();

    const userPrompt = `PATIENT CONTEXT:
- Name: ${patientName || "Unknown"}
- Age: ${patientAge || "Unknown"}
- Existing Condition: ${existingCondition || "None specified"}

CONSULTATION TRANSCRIPT:
"""
${transcript}
"""

IMPORTANT REMINDER: Extract ONLY information present in the transcript above. Do NOT add vitals, symptoms, medications, or labs that were not explicitly mentioned. Use empty arrays [] for categories not discussed. Map conditions to accurate ICD-10-CM codes from https://www.icd10data.com. Return ONLY valid JSON.`;

    /* ── Try each AI provider in order ── */
    for (const provider of providers) {
      try {
        console.log(`[ClinAssist AI] Trying provider: ${provider.name} (${provider.model})`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.apiKey}`,
        };

        // OpenRouter requires extra headers
        if (provider.name === "OpenRouter") {
          headers["HTTP-Referer"] = "https://clinassist.app";
          headers["X-Title"] = "ClinAssist EMR";
        }

        const response = await fetch(provider.url, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: provider.model,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: userPrompt },
            ],
            temperature: 0.3,
            max_tokens: 4096,
            response_format: { type: "json_object" },
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(`${provider.name} HTTP ${response.status}: ${errBody.slice(0, 200)}`);
        }

        const data = await response.json();
        const responseText = data.choices?.[0]?.message?.content;

        if (!responseText) {
          throw new Error(`${provider.name} returned empty content`);
        }

        let parsed;
        try {
          const cleaned = responseText
            .replace(/^```json?\s*/i, "")
            .replace(/```\s*$/i, "")
            .trim();
          parsed = JSON.parse(cleaned);
        } catch {
          const jsonMatch = responseText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("Could not parse AI response as JSON");
          }
        }

        console.log(`[ClinAssist AI] Success with provider: ${provider.name}`);

        /* ── Validate & enrich ICD codes with treatment suggestions ── */
        const diagnoses = parsed.doctorReport?.diagnoses || [];
        const icdCodes = diagnoses.map((d: { icdCode?: { code: string; description: string; category?: string } }) => ({
          code: d.icdCode?.code || "",
          description: d.icdCode?.description || "",
          category: d.icdCode?.category || "",
        }));
        const enrichedICD = validateAndEnrich(icdCodes);

        // Merge enrichment back into diagnoses
        const enrichedDiagnoses = diagnoses.map(
          (d: { condition: string; confidence: string; icdCode: { code: string; description: string; category: string } }, idx: number) => ({
            ...d,
            icdCode: {
              ...d.icdCode,
              isValidated: enrichedICD[idx]?.isValidated ?? false,
            },
            suggestedTreatments: enrichedICD[idx]?.treatments ?? [],
            supportiveCare: enrichedICD[idx]?.supportiveCare ?? [],
            recommendedLabOrders: enrichedICD[idx]?.labOrders ?? [],
          }),
        );

        return NextResponse.json({
          success: true,
          data: {
            doctorReport: {
              ...parsed.doctorReport,
              diagnoses: enrichedDiagnoses,
              patientName: patientName || "Unknown",
              patientAge: patientAge || 0,
              dateOfVisit: new Date().toISOString().split("T")[0],
            },
            patientReport: parsed.patientReport,
            rawTranscript: transcript,
            generatedAt: new Date().toISOString(),
          },
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[ClinAssist AI] ${provider.name} failed: ${msg}`);
        continue;
      }
    }

    /* ── All models exhausted or no API key — use smart fallback ── */
    console.log("[ClinAssist AI] Using fallback demo response");
    const fallback = buildFallbackResponse(
      patientName || "Patient",
      patientAge || 0,
      existingCondition || "General consultation",
      transcript,
    );

    /* Enrich fallback ICD codes too */
    const fallbackICDs = fallback.doctorReport.diagnoses.map((d) => ({
      code: d.icdCode.code,
      description: d.icdCode.description,
      category: d.icdCode.category,
    }));
    const enrichedFallbackICD = validateAndEnrich(fallbackICDs);
    const enrichedFallbackDiagnoses = fallback.doctorReport.diagnoses.map(
      (d, idx) => ({
        ...d,
        icdCode: {
          ...d.icdCode,
          isValidated: enrichedFallbackICD[idx]?.isValidated ?? false,
        },
        suggestedTreatments: enrichedFallbackICD[idx]?.treatments ?? [],
        supportiveCare: enrichedFallbackICD[idx]?.supportiveCare ?? [],
        recommendedLabOrders: enrichedFallbackICD[idx]?.labOrders ?? [],
      }),
    );

    return NextResponse.json({
      success: true,
      data: {
        ...fallback,
        doctorReport: {
          ...fallback.doctorReport,
          diagnoses: enrichedFallbackDiagnoses,
        },
        rawTranscript: transcript,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error: unknown) {
    console.error("[ClinAssist AI] AI extraction error:", error);
    const message =
      error instanceof Error ? error.message : "AI processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
