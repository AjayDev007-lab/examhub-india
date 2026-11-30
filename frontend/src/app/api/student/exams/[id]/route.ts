import { NextRequest, NextResponse } from "next/server";
import { dbStore } from "@/lib/data";
import { getRequestSession } from "@/lib/requestSession";
import { proxyBackendRequest } from "@/lib/backendProxy";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getRequestSession(request);
  if (!session) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  if (session.role === "student") {
    const { id } = await params;
    return proxyBackendRequest(request, `/api/student/exams/${encodeURIComponent(id)}`, "student");
  }
  try {
    const { id } = await params;
    const regId = parseInt(id);

    const registration = dbStore.studentExamRegistrations.find((r: any) => r.id === regId);
    if (!registration || (session.role !== "admin" && registration.userId !== session.id)) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }
    dbStore.studentExamRegistrations = dbStore.studentExamRegistrations.filter((r: any) => r.id !== regId);
    dbStore.studentCalendarEvents = dbStore.studentCalendarEvents.filter((e: any) => e.registrationId !== regId);
    dbStore.examReminders = dbStore.examReminders.filter((rem: any) => rem.registrationId !== regId);

    return NextResponse.json({ success: true, message: "Exam removed from your list" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to remove exam" }, { status: 500 });
  }
}
