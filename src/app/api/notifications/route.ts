import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { sendDeadlineReminder } from "@/lib/sendgrid/email";
import { UserData } from "@/types";

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split("Bearer ")[1];
    let uid: string;
    let email: string;

    try {
      const decoded = await adminAuth().verifyIdToken(token);
      uid = decoded.uid;
      email = decoded.email || "";
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const db = adminDb();
    const userDoc = await db.collection("users").doc(uid).get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userDoc.data() as UserData;
    const now = new Date();
    let remindersCount = 0;

    for (const item of userData.applicationTimeline || []) {
      if (!item.reminders || !item.deadline) continue;

      const deadline = new Date(item.deadline);
      const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Send reminders at 30, 14, 7, and 1 days before deadline
      if ([30, 14, 7, 1].includes(daysLeft)) {
        await sendDeadlineReminder({
          to: email,
          programName: item.programName,
          university: item.university,
          deadline: item.deadline,
          daysLeft,
        });
        remindersCount++;
      }
    }

    return NextResponse.json({ sent: remindersCount });
  } catch (error) {
    console.error("Error sending notifications:", error);
    return NextResponse.json({ error: "Failed to send notifications" }, { status: 500 });
  }
}
