import { NextRequest, NextResponse } from "next/server";
import { searchICD, lookupByCode, validateAndEnrich } from "@/lib/icd10-database";

/**
 * ICD-10 Lookup API
 * ─────────────────
 * GET  /api/icd-lookup?q=hypertension     → search by text
 * GET  /api/icd-lookup?code=I10           → lookup by exact code
 * POST /api/icd-lookup                     → validate & enrich a list of codes
 */

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const code = searchParams.get("code");
  const limit = parseInt(searchParams.get("limit") || "10", 10);

  if (code) {
    const entry = lookupByCode(code);
    if (!entry) {
      return NextResponse.json(
        { error: `ICD code "${code}" not found in local database` },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: entry });
  }

  if (query) {
    const results = searchICD(query, Math.min(limit, 20));
    return NextResponse.json({
      success: true,
      query,
      count: results.length,
      data: results,
    });
  }

  return NextResponse.json(
    { error: "Provide ?q=<search> or ?code=<ICD-10 code>" },
    { status: 400 },
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const codes: Array<{ code: string; description: string; category?: string }> =
      body.codes || [];

    if (!codes.length) {
      return NextResponse.json(
        { error: "Provide { codes: [{ code, description }] }" },
        { status: 400 },
      );
    }

    const enriched = validateAndEnrich(codes);
    const validated = enriched.filter((c) => c.isValidated).length;

    return NextResponse.json({
      success: true,
      total: enriched.length,
      validated,
      unvalidated: enriched.length - validated,
      data: enriched,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }
}
