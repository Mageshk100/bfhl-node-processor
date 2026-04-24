// app/api/bfhl/route.ts
import { NextRequest, NextResponse } from "next/server";
import { processData } from "@/lib/processor";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || !Array.isArray(body.data)) {
      return NextResponse.json(
        { error: "Invalid request format. 'data' must be an array." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const processedResult = processData(body.data);

    return NextResponse.json(
      {
        user_id: "magesh_16052005",
        email_id: "mk9315@srmist.edu.in",
        college_roll_number: "RA2311003020361",
        hierarchies: processedResult.hierarchies,
        invalid_entries: processedResult.invalidEntries,
        duplicate_edges: processedResult.duplicateEdges,
        summary: processedResult.summary,
      },
      {
        status: 200,
        headers: CORS_HEADERS
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
