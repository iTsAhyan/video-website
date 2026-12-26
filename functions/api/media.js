// Cloudflare Pages Function — shared gallery storage (optional).
//
// GitHub Pages-এ এই ফাইল চলবে না; তখন index.html নিজে থেকেই
// ব্রাউজারের localStorage ব্যবহার করে (প্রত্যেকের গ্যালারি আলাদা)।
//
// সবার জন্য একই গ্যালারি চাইলে এই repo Cloudflare Pages-এ connect করে
// একটা KV namespace বানিয়ে binding নাম দিন: MEDIA_KV
// তাহলেই আপলোড সার্ভারে সেভ হবে এবং সবাই দেখতে পাবে।

const KEY = "items";
const MAX_ITEMS = 500;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function parseMedia(raw) {
  let url;
  try { url = new URL(String(raw || "").trim()); } catch { return null; }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const path = url.pathname;

  let ytId = null;
  if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
    if (path === "/watch") ytId = url.searchParams.get("v");
    else {
      const m = path.match(/^\/(shorts|embed|live|v)\/([\w-]{6,})/);
      if (m) ytId = m[2];
    }
  } else if (host === "youtu.be") {
    const m = path.match(/^\/([\w-]{6,})/);
    if (m) ytId = m[1];
  }
  if (ytId && /^[\w-]{6,}$/.test(ytId)) {
    return { type: "video", provider: "youtube", embedId: ytId,
             thumb: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = path.match(/(\d{5,})/);
    if (m) return { type: "video", provider: "vimeo", embedId: m[1], thumb: "" };
  }
  const ext = (path.split(".").pop() || "").toLowerCase();
  if (["mp4", "webm", "mov", "m4v", "ogg"].includes(ext)) {
    return { type: "video", provider: "file", embedId: "", thumb: "" };
  }
  if (["jpg", "jpeg", "png", "webp", "gif", "avif", "svg", "bmp"].includes(ext)) {
    return { type: "image", provider: "file", embedId: "", thumb: url.href };
  }
  return null;
}

async function readItems(env) {
  const raw = await env.MEDIA_KV.get(KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

export async function onRequest(context) {
  const { request, env } = context;
  if (!env.MEDIA_KV) {
    return json({ error: "MEDIA_KV binding is not set" }, 501);
  }

  if (request.method === "GET") {
    return json({ items: await readItems(env) });
  }

  if (request.method === "POST") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const parsed = parseMedia(body && body.url);
    if (!parsed) return json({ error: "unsupported link" }, 400);
    const item = {
      id: crypto.randomUUID(),
      url: String(body.url).trim(),
      title: String(body.title || (parsed.type === "video" ? "নতুন ভিডিও" : "নতুন ছবি")).slice(0, 120),
      type: parsed.type,
      provider: parsed.provider,
      embedId: parsed.embedId,
      thumb: parsed.thumb,
      createdAt: Date.now(),
    };
    const items = await readItems(env);
    items.unshift(item);
    await env.MEDIA_KV.put(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
    return json({ item }, 201);
  }

  if (request.method === "DELETE") {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return json({ error: "id required" }, 400);
    const items = (await readItems(env)).filter((i) => i.id !== id);
    await env.MEDIA_KV.put(KEY, JSON.stringify(items));
    return json({ ok: true });
  }

  return json({ error: "method not allowed" }, 405);
}
