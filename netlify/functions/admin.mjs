import { generateCode, resetCode, setDisabled, deleteCode, setUpdate,
  getUpdate, isCodeRecord, adminPasswordOk, makeResetCode,
  markResetSent, cancelResetCode, useResetCode } from "./_codes.mjs";
import { codeStore, json } from "./_store.mjs";

const ADMIN_EMAIL = "hassankiyani778@gmail.com";

// Reset code Netlify Forms se jata hai: function khud site ke hidden
// "password-reset" form mein code bhejta hai, Netlify use save karke
// email notification Hassan ko bhej deta hai. FormSubmit asal test
// mein down mila (HTTP 521), is liye wo sirf backup hai.
async function emailResetCode(code) {
  const message = `Assalamu Alaikum Hassan,\n\nAap ka Veyra Admin Panel password reset code hai: ${code}\n\nYe code 15 minute tak chalega. Reset page par ye code aur naya password likhein.\n\nAgar aap ne ye nahi mangwaya to is email ko nazarandaz kar dein, password nahi badlega.\n\nHK Developer`;
  // Pehla tareeqa: Netlify Forms (asal test mein HTTP 200, submission save).
  try {
    const body = new URLSearchParams({
      "form-name": "password-reset", code, message });
    const r = await fetch("https://veyra-keyboard.netlify.app/hk-reset.html", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    if (r.ok) return { via: "netlify-forms" };
  } catch {}
  // Backup: FormSubmit (kabhi down ho jata hai).
  const r = await fetch(
    `https://formsubmit.co/ajax/${ADMIN_EMAIL}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        origin: "https://veyra-keyboard.netlify.app",
        referer: "https://veyra-keyboard.netlify.app/hk-reset.html",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      },
      body: JSON.stringify({
        _subject: "Veyra Admin Password Reset Code",
        _template: "box", _captcha: "false",
        _url: "https://veyra-keyboard.netlify.app/hk-reset.html",
        message,
      }),
    });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.success === false || data.success === "false") {
    const msg = String(data.message || "");
    const err = new Error("email failed " + r.status + " " + msg);
    err.activation = /activ/i.test(msg);
    throw err;
  }
  return data;
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { ok: false, message: "POST only" });
  let body;
  try { body = await req.json(); } catch { body = {}; }
  const store = codeStore();
  try {
    // ---- bina login wale actions (forgot password) ----
    if (body.action === "requestReset") {
      const made = await makeResetCode(store);
      if (!made.ok) return json(429, { ok: false, message: made.message });
      try {
        await emailResetCode(made.code);
      } catch (e) {
        // Fail par rate limit saaf — foran dobara try ho sakta hai.
        await cancelResetCode(store);
        return json(502, { ok: false,
          message: e.activation
            ? "One-time activation email sent. Please check your inbox and spam folder, click Activate, then press Send Code again."
            : "Could not send the code. Please try again." });
      }
      // Rate limit sirf kamyab email ke baad.
      await markResetSent(store);
      return json(200, { ok: true,
        message: "Code sent. Please enter it below." });
    }
    if (body.action === "resetPassword") {
      const done = await useResetCode(store, body.code, body.newPassword);
      return done.ok
        ? json(200, { ok: true, message: "Password changed. Please log in with your new password." })
        : json(400, { ok: false, message: done.message });
    }
    // ---- login lazmi ----
    if (!process.env.ADMIN_PASSWORD)
      return json(503, { ok: false, error: "setup",
        message: "Pehle Netlify mein ADMIN_PASSWORD set karein." });
    const given = req.headers.get("x-admin-password") || body.password || "";
    // Rate limit: ek IP se 5 ghalat password = 15 minute band.
    const ip = (req.headers.get("x-nf-client-connection-ip") ||
      req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    const rlKey = "__rl__" + ip;
    const rl = await store.get(rlKey) || { fails: 0, until: 0 };
    if (rl.until && Date.now() < rl.until)
      return json(429, { ok: false,
        message: "Too many wrong attempts. Please wait 15 minutes." });
    if (!(await adminPasswordOk(store, given, process.env.ADMIN_PASSWORD))) {
      rl.fails = (rl.fails || 0) + 1;
      if (rl.fails >= 5) { rl.until = Date.now() + 15 * 60000; rl.fails = 0; }
      await store.set(rlKey, rl);
      return json(401, { ok: false, message: "Password ghalat hai." });
    }
    if (rl.fails || rl.until) await store.set(rlKey, { fails: 0, until: 0 });
    if (body.action === "login")
      return json(200, { ok: true, message: "Login ho gaya." });
    // Vault (hk-vault.html): wahi admin password, alag password nahi.
    // Password reset ho to adminPasswordOk naya wala check karta hai,
    // is liye vault par bhi naya password hi lagega.
    if (body.action === "vault") {
      const V = "assets/vault/";
      if (!process.env.VAULT_KEY)
        return json(503, { ok: false,
          message: "Vault setup baqi hai: Netlify mein VAULT_KEY set karein." });
      return json(200, { ok: true, vaultKey: process.env.VAULT_KEY, vault: {
        apps: [
          { title: "Veyra Keyboard v7.17 APK", latest: true,
            note: "",
            href: "assets/veyra-keyboard.apk" },
          { title: "Veyra Keyboard v7.17 AAB",
            note: "",
            href: V + "Veyra-Keyboard-v7.17.aab.enc" },
          { title: "Veyra Keyboard v7.11 APK",
            note: "",
            href: V + "Veyra-Keyboard-v7.11.apk.enc" },
        ],
        backup: [
          { title: "VEYRA-PROJECT-PROMPT.txt",
            note: "",
            href: V + "VEYRA-PROJECT-PROMPT.txt.enc" },
          { title: "Veyra-Full-Backup.zip",
            note: "",
            href: V + "Veyra-Full-Backup.zip.enc" },
          { title: "Veyra-Source-Code.zip",
            note: "",
            href: V + "Veyra-Source-Code.zip.enc" },
        ],
        play: [
          { title: "Play Store Description", note: "",
            href: V + "play-store-description.txt.enc" },
          { title: "Data Safety Answers", note: "",
            href: V + "data-safety-answers.txt.enc" },
          { title: "Privacy Policy", note: "",
            href: V + "privacy-policy.txt.enc" },
        ],
        videos: [
          { title: "Urdu Worldwide Video", note: "",
            href: V + "Veyra-Ad-Video-Urdu-Worldwide.mp4.enc" },
          { title: "English Worldwide Video", note: "",
            href: "assets/veyra-keyboard-video.mp4" },
        ],
        key: [
          { title: "Key", note: "",
            href: V + "Key.txt.enc" },
        ],
        shots: [
          ["01-home.png","Home"],["02-keyboard-english.png","English Keyboard"],
          ["03-keyboard-urdu.png","Urdu Keyboard"],["04-themes.png","Themes"],
          ["05-translation.png","Translation"],["06-about.png","About"],
          ["07-api-key.png","API Key"],["08-emoji.png","Emoji"],
          ["09-translate-bubble.png","Translate Bubble"],
        ].map(([f,t]) => ({ title: t, href: V + f + ".enc" })),
      }});
    }
    if (body.action === "generate") {
      const rec = await generateCode(store, { customer: body.customer,
        email: body.email, whatsapp: body.whatsapp });
      return json(200, { ok: true, code: rec.code, record: rec });
    }
    if (body.action === "list") {
      const codes = (await store.list()).filter(isCodeRecord);
      return json(200, { ok: true, codes, update: await getUpdate(store) });
    }
    if (body.action === "reset") {
      const rec = await resetCode(store, body.code);
      return rec ? json(200, { ok: true, record: rec })
                 : json(404, { ok: false, message: "Code nahi mila." });
    }
    if (body.action === "disable" || body.action === "enable") {
      const rec = await setDisabled(store, body.code,
        body.action === "disable");
      return rec ? json(200, { ok: true, record: rec })
                 : json(404, { ok: false, message: "Code nahi mila." });
    }
    if (body.action === "delete") {
      const rec = await deleteCode(store, body.code);
      return rec ? json(200, { ok: true, record: rec })
                 : json(404, { ok: false, message: "Code nahi mila." });
    }
    if (body.action === "setUpdate") {
      const update = await setUpdate(store, body);
      return update ? json(200, { ok: true, update })
        : json(400, { ok: false,
            message: "Version aur sahi download link (https://...) lazmi hai." });
    }
    return json(400, { ok: false, message: "Unknown action" });
  } catch (e) {
    return json(500, { ok: false, message: "Server masla hai." });
  }
};
