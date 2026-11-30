import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/data";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  if (session.role === "student") return proxyBackendRequest(request, "/api/student/reminders", "student");
  try {
    const { searchParams } = new URL(request.url);
    const requestedUserId = Number(searchParams.get("user_id"));
    const userId = session.role === "admin" && Number.isSafeInteger(requestedUserId) && requestedUserId > 0 ? requestedUserId : session.id;
    const status = searchParams.get("status");

    let reminders = dbStore.examReminders.filter((rem: any) => rem.userId === userId);
    if (status && status !== "ALL") {
      reminders = reminders.filter((rem: any) => rem.status === status);
    }

    const out = reminders.map((rem: any) => ({
      id: rem.id,
      registration_id: rem.registrationId,
      examination_id: rem.examinationId,
      reminder_type: rem.reminderType,
      title: rem.title,
      message: rem.message,
      scheduled_for: rem.scheduledFor,
      status: rem.status,
      delivery_channel: rem.deliveryChannel
    }));

    return NextResponse.json({ total: out.length, reminders: out });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load reminders" }, { status: 500 });
  }
}
