import { isAuthenticated } from "../../_lib/auth.js";
const categories = ["burgers","menus","combos","extras"];
export async function onRequestGet({ request, env }) {
  if (!await isAuthenticated(request, env.SESSION_SECRET)) return Response.json({ error: "Não autorizado." }, { status: 401 });
  if (!env.DB) return Response.json({ error: "Base de dados ainda não configurada." }, { status: 503 });
  const result = await env.DB.prepare("SELECT * FROM products ORDER BY sort_order,id").all();
  return Response.json({ products: result.results || [] }, { headers: { "Cache-Control": "no-store" } });
}
export async function onRequestPost({ request, env }) {
  if (!await isAuthenticated(request, env.SESSION_SECRET)) return Response.json({ error: "Não autorizado." }, { status: 401 });
  if (!env.DB) return Response.json({ error: "Base de dados ainda não configurada." }, { status: 503 });
  const p = await request.json().catch(() => ({}));
  if (!p.name?.trim() || !categories.includes(p.category) || !Number.isInteger(p.price_cents) || p.price_cents < 0) return Response.json({ error: "Preenche nome, categoria e preço válido em cêntimos." }, { status: 400 });
  const result = await env.DB.prepare("INSERT INTO products(name,category,description,price_cents,active,sort_order) VALUES(?,?,?,?,?,?)").bind(p.name.trim(),p.category,String(p.description||""),p.price_cents,p.active===false?0:1,Number(p.sort_order)||0).run();
  return Response.json({ ok:true, id:result.meta?.last_row_id }, { status:201 });
}
export async function onRequestPatch({ request, env }) {
  if (!await isAuthenticated(request, env.SESSION_SECRET)) return Response.json({ error: "Não autorizado." }, { status: 401 });
  if (!env.DB) return Response.json({ error: "Base de dados ainda não configurada." }, { status: 503 });
  const p = await request.json().catch(() => ({}));
  if (!Number.isInteger(p.id) || !p.name?.trim() || !categories.includes(p.category) || !Number.isInteger(p.price_cents) || p.price_cents < 0) return Response.json({ error: "Dados de produto inválidos." }, { status:400 });
  const result = await env.DB.prepare("UPDATE products SET name=?,category=?,description=?,price_cents=?,active=?,sort_order=? WHERE id=?").bind(p.name.trim(),p.category,String(p.description||""),p.price_cents,p.active===false?0:1,Number(p.sort_order)||0,p.id).run();
  return Response.json({ ok:true, changes:result.meta?.changes||0 });
}
export async function onRequestDelete({ request, env }) {
  if (!await isAuthenticated(request, env.SESSION_SECRET)) return Response.json({ error: "Não autorizado." }, { status: 401 });
  if (!env.DB) return Response.json({ error: "Base de dados ainda não configurada." }, { status: 503 });
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "ID inválido." }, { status:400 });
  await env.DB.prepare("UPDATE products SET active=0 WHERE id=?").bind(id).run();
  return Response.json({ ok:true });
}
