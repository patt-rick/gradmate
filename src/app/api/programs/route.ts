import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { Program } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const field = searchParams.get("field");
    const country = searchParams.get("country");
    const maxTuition = searchParams.get("maxTuition");
    const degreeType = searchParams.get("degreeType");
    const search = searchParams.get("search");

    const db = adminDb();
    let query = db.collection("programs").orderBy("ranking", "asc");

    const snapshot = await query.limit(100).get();
    let programs: Program[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Program[];

    // Apply filters in memory
    if (field) {
      programs = programs.filter((p) =>
        p.field.toLowerCase().includes(field.toLowerCase())
      );
    }

    if (country) {
      programs = programs.filter((p) =>
        p.country.toLowerCase().includes(country.toLowerCase())
      );
    }

    if (maxTuition) {
      const max = parseInt(maxTuition, 10);
      if (!isNaN(max) && max > 0) {
        programs = programs.filter((p) => p.tuition <= max);
      }
    }

    if (degreeType) {
      programs = programs.filter((p) => p.degreeType === degreeType);
    }

    if (search) {
      const q = search.toLowerCase();
      programs = programs.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.university.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ programs });
  } catch (error) {
    console.error("Error fetching programs:", error);
    return NextResponse.json({ error: "Failed to fetch programs" }, { status: 500 });
  }
}
