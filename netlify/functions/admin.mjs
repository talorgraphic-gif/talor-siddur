// דף הניהול: רשימת הזמנות, סימון "שולם" (מוריד מלאי), ביטול, ועדכון מלאי.
// הסיסמה נשמרת בנטליפיי: Site configuration > Environment variables > ADMIN_PASSWORD
import { store, getStock, saveStock, json, DEFAULT_STOCK } from "../lib/shared.mjs";

function authorized(req) {
  const pass = Netlify.env.get("ADMIN_PASSWORD");
  return pass && req.headers.get("x-admin-pass") === pass;
}

async function listOrders() {
  const s = store();
  const { blobs } = await s.list({ prefix: "order/" });
  const orders = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return orders.filter(Boolean).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export default async (req) => {
  if (!Netlify.env.get("ADMIN_PASSWORD")) return json({ error: "no-password-set" }, 503);
  if (!authorized(req)) return json({ error: "wrong-password" }, 401);

  if (req.method === "GET") {
    return json({ orders: await listOrders(), stock: await getStock() });
  }

  const body = await req.json().catch(() => ({}));
  const s = store();

  if (body.action === "setStock") {
    const next = {};
    for (const k of Object.keys(DEFAULT_STOCK)) next[k] = Math.max(0, Math.round(Number(body.stock?.[k]) || 0));
    await saveStock(next);
    return json({ stock: next });
  }

  if (body.action === "setStatus") {
    const key = "order/" + body.id;
    const order = await s.get(key, { type: "json" });
    if (!order) return json({ error: "not-found" }, 404);
    const from = order.status, to = body.status;
    if (!["pending", "paid", "cancelled"].includes(to)) return json({ error: "bad-status" }, 400);
    const stock = await getStock();
    const qty = order.quantity || 1;
    if (order.modelId in stock) {
      if (from !== "paid" && to === "paid") stock[order.modelId] = Math.max(0, stock[order.modelId] - qty);
      if (from === "paid" && to !== "paid") stock[order.modelId] += qty;
      await saveStock(stock);
    }
    order.status = to;
    order.updatedAt = new Date().toISOString();
    await s.setJSON(key, order);
    return json({ order, stock });
  }

  if (body.action === "delete") {
    await s.delete("order/" + body.id);
    return json({ ok: true });
  }

  return json({ error: "unknown-action" }, 400);
};

export const config = { path: "/api/admin" };
