import { createHash, randomBytes } from "node:crypto";
import { getFirestoreAdminDb } from "./firebaseAdmin";

export type TelegramChannelRole = "results" | "privateJobs";
const ROLES: TelegramChannelRole[] = ["results", "privateJobs"];
const COLLECTION = "telegram_channel_links";
const CHALLENGES = "telegram_channel_link_challenges";

export function isChannelRole(value: unknown): value is TelegramChannelRole {
  return ROLES.includes(value as TelegramChannelRole);
}

// Telegram accepts numeric IDs verbatim and usernames with an @ prefix.
export function normalizeTelegramChannel(value: string): string | null {
  const id = value.trim();
  if (/^-\d+$/.test(id)) return id;
  if (/^@?[A-Za-z][A-Za-z0-9_]{4,31}$/.test(id)) return `@${id.replace(/^@/, "")}`;
  return null;
}

const envName = (role: TelegramChannelRole) => role === "results" ? "TELEGRAM_RESULTS_CHANNEL_ID" : "TELEGRAM_PRIVATE_JOBS_CHANNEL_ID";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export async function getLinkedChannel(role: TelegramChannelRole): Promise<string | null> {
  const configured = process.env[envName(role)];
  if (configured) return normalizeTelegramChannel(configured);
  const db = getFirestoreAdminDb();
  if (!db) return null;
  const doc = await db.collection(COLLECTION).doc(role).get();
  return doc.exists ? normalizeTelegramChannel(String(doc.data()?.channelId || "")) : null;
}

export async function getChannelLinkedAt(role: TelegramChannelRole): Promise<string | null> {
  const db = getFirestoreAdminDb();
  if (!db) return null;
  const doc = await db.collection(COLLECTION).doc(role).get();
  return doc.exists ? String(doc.data()?.linkedAt || "") || null : null;
}

export async function checkChannelPosting(token: string, channelId: string) {
  if (!token) return { ok: false, title: "", reason: "Bot token is not configured" };
  try {
    const me = await (await fetch(`https://api.telegram.org/bot${token}/getMe`, { cache: "no-store", signal: AbortSignal.timeout(8000) })).json();
    if (!me.ok) throw new Error();
    const [chat, member] = await Promise.all([
      fetch(`https://api.telegram.org/bot${token}/getChat?chat_id=${encodeURIComponent(channelId)}`, { cache: "no-store", signal: AbortSignal.timeout(8000) }).then(r => r.json()),
      fetch(`https://api.telegram.org/bot${token}/getChatMember?chat_id=${encodeURIComponent(channelId)}&user_id=${me.result.id}`, { cache: "no-store", signal: AbortSignal.timeout(8000) }).then(r => r.json())
    ]);
    const ok = Boolean(chat.ok && chat.result?.type === "channel" && member.ok && (member.result?.status === "creator" || (member.result?.status === "administrator" && member.result?.can_post_messages)));
    return { ok, title: chat.ok ? String(chat.result?.title || "") : "", reason: ok ? "Posting permission verified" : "Bot needs channel administrator posting permission" };
  } catch {
    return { ok: false, title: "", reason: "Telegram permission check unavailable" };
  }
}

export async function createChannelChallenge(role: TelegramChannelRole) {
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Channel storage unavailable");
  const code = randomBytes(24).toString("hex");
  const expiresAt = Date.now() + 15 * 60 * 1000;
  await db.collection(CHALLENGES).doc(role).set({ codeHash: hash(code), expiresAt });
  return { text: `EXAMHUB-LINK ${code}`, expiresAt };
}

export async function acceptChannelPost(post: any, token: string): Promise<void> {
  const match = String(post?.text || "").trim().match(/^EXAMHUB-LINK ([a-f0-9]{48})$/);
  if (!match || post?.chat?.type !== "channel" || !Number.isSafeInteger(post.chat.id) || post.chat.id >= 0) return;
  const db = getFirestoreAdminDb();
  if (!db) throw new Error("Channel storage unavailable");
  const codeHash = hash(match[1]);
  for (const role of ROLES) {
    const ref = db.collection(CHALLENGES).doc(role);
    const snapshot = await ref.get();
    const challenge = snapshot.data();
    if (!challenge || challenge.codeHash !== codeHash || challenge.expiresAt < Date.now()) continue;
    const channelId = String(post.chat.id);
    const permission = await checkChannelPosting(token, channelId);
    if (!permission.ok) return;
    await db.runTransaction(async tx => {
      const current = (await tx.get(ref)).data();
      if (!current || current.codeHash !== codeHash || current.expiresAt < Date.now()) return;
      tx.set(db.collection(COLLECTION).doc(role), { channelId, title: permission.title, linkedAt: new Date().toISOString() });
      tx.delete(ref);
    });
    return;
  }
}

export async function getJobChannel(job: any): Promise<string | null> {
  const category = String(job?.category || "").toUpperCase();
  if (["PRIVATE", "IT_CAREERS"].includes(String(job?.sector || "").toUpperCase()) || ["IT", "PRIVATE_JOB", "IT_PRIVATE", "PRIVATE", "PRIVATE_JOBS"].includes(category)) return getLinkedChannel("privateJobs");
  return normalizeTelegramChannel(process.env.TELEGRAM_CHANNEL_ID || "");
}
