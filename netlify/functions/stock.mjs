// מחזיר לאתר כמה נשאר מכל סידור
import { getStock, json } from "../lib/shared.mjs";

export default async () => {
  try {
    return json({ stock: await getStock() });
  } catch (e) {
    return json({ error: "stock unavailable" }, 500);
  }
};

export const config = { path: "/api/stock" };
