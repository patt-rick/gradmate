import { NextRequest, NextResponse } from "next/server";
import { generateDocument } from "@/lib/ai/generate";
import { GenerateRequest } from "@/types";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split("Bearer ")[1];
    try {
      await adminAuth().verifyIdToken(token);
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body: GenerateRequest = await request.json();

    if (!body.type || !body.userProfile) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await generateDocument(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error generating document:", error);
    return NextResponse.json({ error: "Failed to generate document" }, { status: 500 });
  }
}
