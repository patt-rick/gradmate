import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { SEED_PROGRAMS, SEED_SCHOLARSHIPS } from "@/lib/seed/data";

export async function POST(request: NextRequest) {
  try {
    // Require ADMIN_SECRET to be set and match — fail closed if unconfigured
    const adminSecret = request.headers.get("X-Admin-Secret");
    if (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = adminDb();
    const batch = db.batch();
    let programsCount = 0;
    let scholarshipsCount = 0;

    // Seed programs
    for (const program of SEED_PROGRAMS) {
      const docRef = db.collection("programs").doc();
      batch.set(docRef, { ...program, updatedAt: new Date().toISOString() });
      programsCount++;
    }

    // Seed scholarships
    for (const scholarship of SEED_SCHOLARSHIPS) {
      const docRef = db.collection("scholarships").doc();
      batch.set(docRef, { ...scholarship, updatedAt: new Date().toISOString() });
      scholarshipsCount++;
    }

    await batch.commit();

    return NextResponse.json({
      success: true,
      programsAdded: programsCount,
      scholarshipsAdded: scholarshipsCount,
    });
  } catch (error) {
    console.error("Error refreshing data:", error);
    return NextResponse.json({ error: "Failed to refresh data" }, { status: 500 });
  }
}
