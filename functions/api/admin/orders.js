import { isAuthenticated } from "../../_lib/auth.js";
const statuses = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "completed", "cancelled"];
export async function onRequestGet({ request, env }) {
  if (!await isAuthenticated(request, env.SESSION_SECRET)) return Response.json({ error: "Não autorizado." }, { status: 401 });
  if (!env.DB) return Response.json({ error: "Base de dados ainda não configurada." }, { status: 503 });
  const result = await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200").all();
  return Response.json({ orders: (result.results || []).map(o => ({ ...o, items: JSON.parse(o.items_json || "[]") })) }, { headers: { "Cache-Control": "no-store" } });
}
export async function onRequestPatch({ request, env }) {
  if (!await isAuthenticated(request, env.SESSION_SECRET)) return Response.json({ error: "Não autorizado." }, { status: 401 });
  if (!env.DB) return Response.json({ error: "Base de dados ainda não configurada." }, { status: 503 });
  const { order_number, status } = await request.json().catch(() => ({}));
  if (!order_number || !statuses.includes(status)) return Response.json({ error: "Estado ou encomenda inválidos." }, { status: 400 });
  const result = await env.DB.prepare("UPDATE orders SET status=? WHERE order_number=?").bind(status, order_number).run();
  if (!result.meta?.changes) return Response.json({ error: "Encomenda não encontrada." }, { status: 404 });
  return Response.json({ ok: true, order_number, status });
}
