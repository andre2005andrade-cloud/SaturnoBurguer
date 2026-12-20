import { createSession, cookieOptions } from "../../_lib/auth.js";
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return Response.json({ error: "Configuração administrativa em falta." }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const supplied = String(body.password || "");
  const expected = String(env.ADMIN_PASSWORD);
  const a = new TextEncoder().encode(supplied), b = new TextEncoder().encode(expected);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] || 0) ^ (b[i] || 0);
  if (diff !== 0) return Response.json({ error: "Palavra-passe incorreta." }, { status: 401 });
  const token = await createSession(env.SESSION_SECRET);
  return Response.json({ ok: true }, { headers: { "Set-Cookie": "saturno_admin=" + token + "; " + cookieOptions, "Cache-Control": "no-store" } });
}
