// רץ אוטומטית בכל פעם שנשלחת הזמנה בטופס של נטליפיי, ושומר אותה ברשימת ההזמנות של דף הניהול.
// המלאי לא יורד כאן. הוא יורד רק כשמסמנים "שולם" בדף הניהול.
import { store } from "../lib/shared.mjs";

const fileUrl = (v) => (v && typeof v === "object" ? v.url || "" : typeof v === "string" && v.startsWith("http") ? v : "");

export default async (req) => {
  const body = await req.json();
  const p = body.payload || {};
  if (p.form_name && p.form_name !== "siddur-order") return new Response("skip");
  const d = p.data || {};
  const id = p.id || String(Date.now());
  const order = {
    id,
    createdAt: p.created_at || new Date().toISOString(),
    status: "pending", // pending | paid | cancelled
    modelId: d.model_id || "",
    model: d.model || "",
    sides: d.sides || "",
    quantity: Number(d.quantity) || 1,
    total: d.total || "",
    lineFront: d.line_front || "",
    photoFront: fileUrl(d.photo_front),
    backType: d.back_type || "",
    lineBack: d.line_back || "",
    photoBack: fileUrl(d.photo_back),
    backName: [d.back_name, d.back_name_line].filter(Boolean).join(" · "),
    backText: d.back_text || "",
    backPsalm: [d.back_psalm, d.back_psalm_other].filter(Boolean).join(" · "),
    delivery: d.delivery || "",
    city: d.city || "",
    name: d.name || "",
    phone: d.phone || "",
    notes: d.notes || "",
  };
  await store().setJSON("order/" + id, order);
  return new Response("ok");
};
