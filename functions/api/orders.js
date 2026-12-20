export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return Response.json({ error: "Sistema de encomendas ainda não configurado. Contacta-nos por telefone." }, { status: 503 });
    const body = await request.json();
    const { customer, fulfilment, address, payment, requested_time, notes, items } = body || {};
    const phone = String(customer?.phone || "").trim();
    if (!String(customer?.name || "").trim() || !/^\+?[0-9 ()-]{8,20}$/.test(phone) || !Array.isArray(items) || !items.length || items.length > 30) return Response.json({ error: "Preenche o nome, telefone e produtos válidos." }, { status: 400 });
    if (!["pickup", "delivery"].includes(fulfilment) || !["cash", "online"].includes(payment)) return Response.json({ error: "Opção de entrega ou pagamento inválida." }, { status: 400 });
    if (fulfilment === "delivery" && !String(address || "").trim()) return Response.json({ error: "Indica a morada de entrega." }, { status: 400 });
    if (payment === "online" && (!env.STRIPE_SECRET_KEY || !env.PUBLIC_SITE_URL)) return Response.json({ error: "Pagamento online ainda não está configurado. Escolhe pagamento na entrega/recolha." }, { status: 503 });
    const safeItems = [];
    for (const item of items) {
      const name = String(item?.name || "").trim();
      const product = await env.DB.prepare("SELECT name,price_cents FROM products WHERE name=? AND active=1").bind(name).first();
      if (!product) return Response.json({ error: "Produto indisponível: " + name }, { status: 400 });
      safeItems.push({ name: product.name, price: product.price_cents / 100 });
    }
    const total = safeItems.reduce((sum, item) => sum + item.price, 0);
    const orderNumber = "SAT-" + crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
    const now = new Date().toISOString();
    await env.DB.prepare("INSERT INTO orders (order_number,customer_name,customer_phone,fulfilment,address,payment_method,requested_time,notes,items_json,total_cents,status,payment_status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(orderNumber,String(customer.name).trim().slice(0,100),phone.slice(0,30),fulfilment,String(address||"").slice(0,500),payment,String(requested_time||"").slice(0,80),String(notes||"").slice(0,1000),JSON.stringify(safeItems),Math.round(total*100),"pending",payment==="online"?"awaiting_payment":"pay_on_collection",now).run();
    if (payment === "online") {
      const params = new URLSearchParams();
      params.set("mode","payment");
      params.set("success_url",env.PUBLIC_SITE_URL+"/?payment=success&order="+orderNumber);
      params.set("cancel_url",env.PUBLIC_SITE_URL+"/?payment=cancelled&order="+orderNumber);
      params.set("metadata[order_number]",orderNumber);
      safeItems.forEach((item,i)=>{params.set("line_items["+i+"][price_data][currency]","eur");params.set("line_items["+i+"][price_data][unit_amount]",String(Math.round(item.price*100)));params.set("line_items["+i+"][price_data][product_data][name]",item.name);params.set("line_items["+i+"][quantity]","1");});
      const stripe = await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY,"Content-Type":"application/x-www-form-urlencoded"},body:params});
      const session = await stripe.json();
      if (!stripe.ok) {
        await env.DB.prepare("UPDATE orders SET payment_status='failed',status='cancelled' WHERE order_number=?").bind(orderNumber).run();
        return Response.json({error:"Não foi possível iniciar o pagamento online."},{status:502});
      }
      await env.DB.prepare("UPDATE orders SET stripe_session_id=? WHERE order_number=?").bind(session.id,orderNumber).run();
      if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
        const message = "🍔 Nova encomenda " + orderNumber + "\\n" + customer.name + " · " + phone + "\\nPagamento online pendente · Total: " + total.toFixed(2) + "€";
        await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text:message}) }).catch(()=>{});
      }
      return Response.json({order_number:orderNumber,checkout_url:session.url});
    }
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      const message = "🍔 Nova encomenda "+orderNumber+"\\n"+customer.name+" · "+phone+"\\n"+(fulfilment==="delivery"?"Entrega: "+address:"Recolha") +"\\n"+safeItems.map(x=>x.name+" — "+x.price.toFixed(2)+"€").join("\\n")+"\\nTotal: "+total.toFixed(2)+"€";
      await fetch("https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text:message})}).catch(()=>{});
    }
    return Response.json({order_number:orderNumber,total:Number(total.toFixed(2)),status:"pending"},{status:201});
  } catch (error) {
    return Response.json({error:"Não foi possível registar a encomenda. Verifica os dados e tenta novamente."},{status:500});
  }
}