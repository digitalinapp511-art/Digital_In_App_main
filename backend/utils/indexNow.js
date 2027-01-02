const SITE_HOST = "digitalinapp.in";
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || "7c8f2b91e4a6d3058f1c7e9b4a2d605f";

/**
 * Fire-and-forget IndexNow ping so Bing & ChatGPT Search index newly published URLs quickly.
 * Never throws or blocks API responses.
 */
async function pingIndexNow(urls = []) {
  const cleanUrls = urls
    .filter((u) => typeof u === "string" && /^https:\/\/digitalinapp\.in\//i.test(u))
    .slice(0, 50);
  if (!cleanUrls.length || typeof fetch !== "function") return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: SITE_HOST,
        key: INDEXNOW_KEY,
        keyLocation: `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`,
        urlList: cleanUrls,
      }),
      signal: controller.signal,
    });
    console.log(`IndexNow ping -> HTTP ${res.status} (${cleanUrls.length} urls)`);
  } catch (err) {
    console.warn("IndexNow ping skipped:", err?.message || err);
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { pingIndexNow };
