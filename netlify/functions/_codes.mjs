// Shared activation-code logic. Store interface: get(key)->obj|null,
// set(key,obj), list()->[obj]. Netlify Blobs in production, Map in tests.
import { randomInt, randomBytes, createHash, timingSafeEqual } from "node:crypto";

const CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no I,L,O,0,1 confusion
const UPDATE_KEY = "__update__";
export function normalizeCode(raw) {
  if (!raw) return "";
  let s = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (s.startsWith("VEYRA")) s = s.slice(5);
  if (s.length !== 8) return "";
  return `VEYRA-${s.slice(0, 4)}-${s.slice(4)}`;
}
export function makeCode() {
  let s = "";
  for (let i = 0; i < 8; i++) s += CHARS[randomInt(CHARS.length)];
  return `VEYRA-${s.slice(0, 4)}-${s.slice(4)}`;
}
const clean = (v, n) => String(v || "").trim().slice(0, n);
// customer/email/whatsapp sab optional hain — koi lazmi nahi.
export async function generateCode(store, info = {}) {
  if (typeof info === "string") info = { customer: info };
  for (let tries = 0; tries < 20; tries++) {
    const code = makeCode();
    if (await store.get(code)) continue;
    const rec = { code, customer: clean(info.customer, 120),
      email: clean(info.email, 160), whatsapp: clean(info.whatsapp, 40),
      createdAt: new Date().toISOString(), deviceId: "", activatedAt: "",
      disabled: false, disabledAt: "", lastSeen: "", lockedAt: "" };
    await store.set(code, rec);
    return rec;
  }
  throw new Error("could not generate unique code");
}
export async function getUpdate(store) {
  const u = await store.get(UPDATE_KEY);
  return u && u.version ? { version: u.version, link: u.link || "",
    message: u.message || "This is a new update version, kindly download it.",
    publishedAt: u.publishedAt || "" } : null;
}
export async function setUpdate(store, info = {}) {
  const version = clean(info.version, 30), link = clean(info.link, 500);
  if (!version || !/^https?:\/\//i.test(link)) return null;
  const rec = { type: "update", version, link,
    message: clean(info.message, 300) ||
      "This is a new update version, kindly download it.",
    publishedAt: new Date().toISOString() };
  await store.set(UPDATE_KEY, rec);
  return getUpdate(store);
}
const DISABLED_MSG =
  "Aap ka access band kar diya gaya hai. Baraye meharbani Hassan Kiyani se rabta karein: WhatsApp +92 370 0370480";
export async function activate(store, rawCode, deviceId) {
  const code = normalizeCode(rawCode);
  if (!code) return { ok: false, status: 400, error: "invalid_format",
    message: "Code ghalat lag raha hai. VEYRA-XXXX-XXXX wala code likhein." };
  if (!deviceId || String(deviceId).length < 8)
    return { ok: false, status: 400, error: "no_device", message: "Device pehchan nahi hui." };
  const rec = await store.get(code);
  if (!rec) return { ok: false, status: 404, error: "not_found",
    message: "Ye code sahi nahi hai. Code dobara check karke likhein." };
  if (rec.disabled) {
    // App ne band wala jawab le liya = app lock ho gayi (ack).
    if (rec.deviceId && rec.deviceId === String(deviceId)) {
      rec.lastSeen = new Date().toISOString();
      rec.lockedAt = rec.lastSeen;
      await store.set(code, rec);
    }
    return { ok: false, status: 403, error: "disabled",
      message: DISABLED_MSG };
  }
  const update = await getUpdate(store);
  if (!rec.deviceId) {
    rec.deviceId = String(deviceId);
    rec.activatedAt = new Date().toISOString();
    rec.lastSeen = rec.activatedAt;
    rec.lockedAt = "";
    await store.set(code, rec);
    return { ok: true, status: 200, code, update, message: "Activate ho gaya!" };
  }
  if (rec.deviceId === String(deviceId)) {
    rec.lastSeen = new Date().toISOString();
    rec.lockedAt = "";
    await store.set(code, rec);
    return { ok: true, status: 200, code, update, message: "Activate ho gaya!" };
  }
  return { ok: false, status: 403, error: "other_device",
    message: "Ye code pehle hi kisi aur mobile par use ho chuka hai. Naye mobile ke liye Hassan Kiyani se rabta karein." };
}
// Periodic check from an already-activated app. Never binds a new device:
// if Hassan reset/disabled the code, the app must lock.
// Status ke liye: har check par lastSeen save hota hai. Band/reset ka
// jawab app ko mil jaye to lockedAt save hota hai (app band ho gayi).
// Band karne ke baad jab tak app check na kare, lockedAt khali rehta
// hai, is liye admin mein status Active hi nazar aata hai.
export async function statusCheck(store, rawCode, deviceId) {
  const code = normalizeCode(rawCode);
  if (!code || !deviceId) return { ok: false, status: 400, error: "bad",
    message: "Code sahi nahi hai." };
  const rec = await store.get(code);
  // Deleted code ka record hi nahi rehta, is liye lockedAt save nahi ho
  // sakta aur wo code admin list mein bhi nazar nahi aata.
  if (!rec) return { ok: false, status: 404, error: "not_found",
    message: "Ye code ab maujood nahi hai. Hassan Kiyani se rabta karein: WhatsApp +92 370 0370480" };
  const now = new Date().toISOString();
  const mine = rec.deviceId && rec.deviceId === String(deviceId);
  if (rec.disabled) {
    if (mine) { rec.lastSeen = now; rec.lockedAt = now;
      await store.set(code, rec); }
    return { ok: false, status: 403, error: "disabled",
      message: DISABLED_MSG };
  }
  if (!rec.deviceId) {
    // Reset ke baad purani app ka check = purani app lock ho gayi.
    // (Nayi app activate hone par lockedAt saaf ho jata hai.)
    rec.lastSeen = now; rec.lockedAt = now;
    await store.set(code, rec);
    return { ok: false, status: 403, error: "reset",
      message: "Aap ka code reset kar diya gaya hai. Dobara activate karne ke liye Hassan Kiyani se rabta karein: WhatsApp +92 370 0370480" };
  }
  if (!mine)
    return { ok: false, status: 403, error: "other_device",
      message: "Ye code kisi aur mobile par hai. Hassan Kiyani se rabta karein: WhatsApp +92 370 0370480" };
  rec.lastSeen = now; rec.lockedAt = "";
  await store.set(code, rec);
  return { ok: true, status: 200, code, update: await getUpdate(store),
    message: "Active hai." };
}
export async function resetCode(store, rawCode) {
  const code = normalizeCode(rawCode);
  const rec = code && await store.get(code);
  if (!rec) return null;
  rec.deviceId = ""; rec.activatedAt = "";
  // Purani app abhi chal rahi ho sakti hai; lockedAt tab lagega jab
  // wo check karke lock ho jaye. Tab tak status Active nazar aayega.
  rec.lockedAt = ""; rec.resetAt = new Date().toISOString();
  await store.set(code, rec);
  return rec;
}
export async function setDisabled(store, rawCode, disabled) {
  const code = normalizeCode(rawCode);
  const rec = code && await store.get(code);
  if (!rec) return null;
  rec.disabled = !!disabled;
  rec.disabledAt = disabled ? new Date().toISOString() : "";
  // Band karte hi Inactive nahi: app check karke lock ho to lockedAt
  // lagega. Dobara Chalao par bhi purana lock saaf.
  rec.lockedAt = "";
  await store.set(code, rec);
  return rec;
}
export const isCodeRecord = (r) => r && typeof r.code === "string" &&
  r.code.startsWith("VEYRA-");

export async function deleteCode(store, rawCode) {
  const code = normalizeCode(rawCode);
  const rec = code && await store.get(code);
  if (!rec) return null;
  await store.delete(code);
  return rec;
}
// ---- Admin password (env pehla, reset ke baad blobs wala naya) ----
const ADMIN_KEY = "__admin__";
const hashPw = (salt, pw) => createHash("sha256").update(salt + ":" + pw).digest("hex");
function safeEq(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
export async function adminPasswordOk(store, given, envPassword) {
  if (!given) return false;
  const rec = await store.get(ADMIN_KEY);
  if (rec && rec.hash && rec.salt) return safeEq(hashPw(rec.salt, given), rec.hash);
  return !!envPassword && safeEq(given, envPassword);
}
export async function setAdminPassword(store, newPassword) {
  const salt = randomBytes(16).toString("hex");
  await store.set(ADMIN_KEY, { type: "admin", salt,
    hash: hashPw(salt, newPassword), changedAt: new Date().toISOString() });
}
// Reset code: sirf Hassan ki email par jata hai, 15 minute valid, 5 tries.
// Rate limit (resetAt) SIRF kamyab email ke baad lagta hai (markResetSent).
// Email fail ho jaye to cancelResetCode sab saaf kar deta hai taake foran
// dobara try ho sake — pehli try par FormSubmit activation pending ho to
// bhi user 60 second ke liye block nahi hota.
export async function makeResetCode(store) {
  const prev = await store.get(ADMIN_KEY) || { type: "admin" };
  if (prev.resetAt && Date.now() - prev.resetAt < 60000)
    return { ok: false, message: "Please wait a minute and try again." };
  const code = String(randomInt(100000, 1000000));
  prev.resetHash = hashPw("reset", code);
  prev.resetExpiry = Date.now() + 15 * 60000;
  prev.resetTries = 0;
  await store.set(ADMIN_KEY, prev);
  return { ok: true, code };
}
// Email kamyab bhejne ke baad hi 60s rate limit shuru karo.
export async function markResetSent(store) {
  const rec = await store.get(ADMIN_KEY) || { type: "admin" };
  rec.resetAt = Date.now();
  await store.set(ADMIN_KEY, rec);
}
// Email fail: code aur rate limit dono saaf, foran dobara try mumkin.
export async function cancelResetCode(store) {
  const rec = await store.get(ADMIN_KEY) || { type: "admin" };
  delete rec.resetHash; delete rec.resetExpiry;
  rec.resetAt = 0; rec.resetTries = 0;
  await store.set(ADMIN_KEY, rec);
}
export async function useResetCode(store, code, newPassword) {
  const rec = await store.get(ADMIN_KEY);
  if (!rec || !rec.resetHash || Date.now() > (rec.resetExpiry || 0))
    return { ok: false, message: "This code has expired. Please request a new code." };
  if ((rec.resetTries || 0) >= 5)
    return { ok: false, message: "Too many wrong attempts. Please request a new code." };
  if (!safeEq(hashPw("reset", String(code || "").trim()), rec.resetHash)) {
    rec.resetTries = (rec.resetTries || 0) + 1;
    await store.set(ADMIN_KEY, rec);
    return { ok: false, message: "Incorrect code." };
  }
  if (!newPassword || String(newPassword).length < 6)
    return { ok: false, message: "New password must be at least 6 characters." };
  const salt = randomBytes(16).toString("hex");
  await store.set(ADMIN_KEY, { type: "admin", salt,
    hash: hashPw(salt, String(newPassword)), resetAt: rec.resetAt || 0,
    changedAt: new Date().toISOString() });
  return { ok: true };
}
