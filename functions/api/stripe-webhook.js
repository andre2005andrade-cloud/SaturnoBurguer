async function verifyStripeSignature(payload, header, secret) {
  const parts = Object.fromEntries(header.split(",").map(x => x.split("=",2)));
  if (!parts.t || !parts.v1 || Math.abs(Date.now()/1000 - Number(parts.t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(parts.t+"."+payload)));
  const hex = [...digest].map(b=>b.toString(16).padStart(2,"0")).join("");
  return hex.length===parts.v1.length && [...hex].reduce((d,c,i)=>d|(c.charCodeAt(0)^parts.v1.charCodeAt(i)),0)===0;
}
export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.DB) return new Response("Webhook não configurado.",{status:503});
  const raw = await request.text();
  if (!await verifyStripeSignature(raw,request.headers.get("Stripe-Signature")||"",env.STRIPE_WEBHOOK_SECRET)) return new Response("Assinatura inválida.",{status:400});
  const event = JSON.parse(raw);
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const order = session.metadata?.order_number;
    if (order) await env.DB.prepare("UPDATE orders SET payment_status='paid',status=CASE WHEN status='pending' THEN 'confirmed' ELSE status END WHERE order_number=? AND stripe_session_id=?").bind(order,session.id).run();
  } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object;
    const order = session.metadata?.order_number;
    if (order) await env.DB.prepare("UPDATE orders SET payment_status='failed' WHERE order_number=? AND stripe_session_id=?").bind(order,session.id).run();
  }
  return new Response("ok");
}
