import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuthorization, unauthorizedResponse } from "@/lib/adminAuth";
import { getFirebaseAdminConfigStatus, getFirestoreAdminDb } from "@/lib/firebaseAdmin";
import { getTelegramConfig } from "@/lib/telegramManager";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = verifyAdminAuthorization(request);
  if (!auth.authorized) return unauthorizedResponse(auth);
  const db = getFirestoreAdminDb();
  const config = getFirebaseAdminConfigStatus();
  let firestore: "connected" | "not_configured" | "unavailable" = db ? "unavailable" : "not_configured";
  let firestoreErrorCode: string | null = null;
  if (db) {
    try {
      await db.collection("system_locks").doc("job_discovery_lock").get();
      firestore = "connected";
    } catch (error) {
      const code = (error as { code?: unknown })?.code;
      firestoreErrorCode = typeof code === "number" || typeof code === "string" ? String(code) : "unknown";
    }
  }
  const telegram = getTelegramConfig();
  return NextResponse.json({
    firebase: {
      projectIdPresent: Boolean(config.projectId),
      clientEmailPresent: config.hasClientEmail,
      privateKeyPresent: config.hasPrivateKey,
      initializationFailed: Boolean(config.error?.startsWith("Firebase Admin initialization error")),
      firestore, firestoreErrorCode
    },
    cronConfigured: Boolean(process.env.CRON_SECRET),
    telegram: {
      tokenConfigured: telegram.isTokenConfigured,
      adminConfigured: telegram.isChatIdConfigured,
      channelConfigured: Boolean(process.env.TELEGRAM_CHANNEL_ID?.trim())
    }
  }, { headers: { "Cache-Control": "no-store" } });
}
