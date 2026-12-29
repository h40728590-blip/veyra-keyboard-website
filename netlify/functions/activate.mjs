import { activate, statusCheck } from "./_codes.mjs";
import { codeStore, json } from "./_store.mjs";

export default async (req) => {
  if (req.method !== "POST") return json(405, { ok: false, message: "POST only" });
  let body;
  try { body = await req.json(); } catch { return json(400, { ok: false, message: "Bad request" }); }
  try {
    const fn = body.action === "check" ? statusCheck : activate;
    const r = await fn(codeStore(), body.code, body.deviceId);
    return json(r.status, { ok: r.ok, error: r.error || "",
      message: r.message, update: r.update || null });
  } catch (e) {
    return json(500, { ok: false, message: "Server masla hai, thodi der baad try karein." });
  }
};
