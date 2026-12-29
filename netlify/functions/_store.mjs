import { getStore } from "@netlify/blobs";
export function codeStore() {
  const s = getStore({ name: "veyra-codes", consistency: "strong" });
  return {
    async get(key) { return await s.get(key, { type: "json" }); },
    async set(key, obj) { await s.setJSON(key, obj); },
    async delete(key) { await s.delete(key); },
    async list() {
      const { blobs } = await s.list();
      const out = [];
      for (const b of blobs) {
        const v = await s.get(b.key, { type: "json" });
        if (v) out.push(v);
      }
      out.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      return out;
    },
  };
}
export const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
});
