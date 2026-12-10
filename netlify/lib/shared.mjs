import { getStore } from "@netlify/blobs";

// מלאי התחלתי (לפי החשבונית מ-10.12.2026). אחרי שהמלאי נשמר פעם אחת, מנהלים אותו מדף הניהול.
export const DEFAULT_STOCK = {
  dovdevan: 5,
  stone: 5,
  beton: 5,
  kashmir: 8,
  bat: 8,
};

export const MODEL_NAMES = {
  dovdevan: "קורדרוי דובדבן",
  stone: "קורדרוי אבן בז׳",
  beton: "בטון ניוד פנינה",
  kashmir: "קשמיר חום",
  bat: "לבת ישראל · קשמיר שמנת",
};

export const store = () => getStore({ name: "siddur", consistency: "strong" });

export async function getStock() {
  const saved = await store().get("stock", { type: "json" });
  return { ...DEFAULT_STOCK, ...(saved || {}) };
}

export async function saveStock(stock) {
  await store().setJSON("stock", stock);
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
