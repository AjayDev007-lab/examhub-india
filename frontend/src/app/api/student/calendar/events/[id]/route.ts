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
    return proxyBackendRequest(request, `/api/student/calendar/events/${encodeURIComponent(id)}`, "student");
  }
  try {
    const { id } = await params;
    const eventId = parseInt(id);

    const event = dbStore.studentCalendarEvents.find((e: any) => e.id === eventId);
    if (!event || (session.role !== "admin" && event.userId !== session.id)) {
      return NextResponse.json({ error: "Calendar event not found" }, { status: 404 });
    }
    dbStore.studentCalendarEvents = dbStore.studentCalendarEvents.filter((e: any) => e.id !== eventId);
    return NextResponse.json({ success: true, message: "Event removed from calendar" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 });
  }
}
