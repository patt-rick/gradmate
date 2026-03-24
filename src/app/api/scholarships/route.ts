import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { Scholarship, UserProfile } from "@/types";
import { isEligibleForScholarship } from "@/lib/matching/eligibility";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country");
    const search = searchParams.get("search");
    const matchProfile = searchParams.get("matchProfile");

    const db = adminDb();
    const snapshot = await db.collection("scholarships").orderBy("amount", "desc").limit(100).get();
    let scholarships: Scholarship[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Scholarship[];

    // Apply filters in memory
    if (country) {
      scholarships = scholarships.filter((s) =>
        s.country.toLowerCase().includes(country.toLowerCase())
      );
    }

    if (search) {
      const q = search.toLowerCase();
      scholarships = scholarships.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.fundingBody.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }

    // Server-side eligibility matching — validate shape before use
    if (matchProfile) {
      try {
        const parsed: unknown = JSON.parse(matchProfile);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          typeof (parsed as Record<string, unknown>).gpa === "number" &&
          typeof (parsed as Record<string, unknown>).citizenship === "string" &&
          typeof (parsed as Record<string, unknown>).fieldOfStudy === "string"
        ) {
          const profile = parsed as UserProfile;
          scholarships = scholarships.filter((s) =>
            isEligibleForScholarship(profile, s)
          );
        }
      } catch {
        // Invalid profile JSON, skip matching
      }
    }

    return NextResponse.json({ scholarships });
  } catch (error) {
    console.error("Error fetching scholarships:", error);
    return NextResponse.json({ error: "Failed to fetch scholarships" }, { status: 500 });
  }
}
