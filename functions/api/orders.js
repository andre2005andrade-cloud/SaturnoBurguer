export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return Response.json({ error: "Sistema de encomendas ainda não configurado." }, { status: 503 });
    const body = await request.json();
    const { customer, fulfilment, address, payment, requested_time, notes, items } = body || {};
    if (!customer?.name || !/^.{8,20}$/.test(customer.phone || "") || !Array.isArray(items) || !items.length) {
      return Response.json({ error: "Preenche o nome, telefone e pelo menos um produto." }, { status: 400 });
    }
    if (!["pickup", "delivery"].includes(fulfilment) || !["cash", "online"].includes(payment)) {
      return Response.json({ error: "Opção de entrega ou pagamento inválida." }, { status: 400 });
    }
    if (fulfilment === "delivery" && !address?.trim()) return Response.json({ error: "Indica a morada de entrega." }, { status: 400 });
    const catalog = {
      "Plutão":8.5,"Clássico Saturno":10,"Titã":11.6,"BigBang Bacon":13.9,"Pandora":13.9,"Netuno":13.5,"Saturno Supremo":18.5,
      "Menu Plutão":14.3,"Menu Clássico Saturno":15.9,"Menu Titã":17.4,"Menu BigBang Bacon":19.7,"Menu Pandora":19.7,
      "Combo Galáxia":35.4,"Combo Foguete":24.7,"Combo Clássico":27.7,"Cachorro Espacial":9.3,"Batata Trovão":4.7,
      "Meteoritos de Frango":7.7,"Meteoritos de Queijo":7.7,"Anéis de Saturno":7.7,"Maionese verde":1,"Molho barbecue":1
    };
    let total = 0;
    const safeItems = items.map(item => {
      const price = catalog[item.name];
      if (typeof price !== "number") throw new Error("Produto não reconhecido: " + item.name);
      total += price;
      return { name:item.name, price };
    });
    const orderNumber = "SAT-" + Date.now().toString().slice(-8);
    const now = new Date().toISOString();
    await env.DB.prepare("INSERT INTO orders (order_number, customer_name, customer_phone, fulfilment, address, payment_method, requested_time, notes, items_json, total_cents, status, payment_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(orderNumber, customer.name.trim(), customer.phone.trim(), fulfilment, address || "", payment, requested_time || "", notes || "", JSON.stringify(safeItems), Math.round(total*100), "pending", payment === "online" ? "awaiting_payment" : "pay_on_collection", now).run();
    if (payment === "online") {
      if (!env.STRIPE_SECRET_KEY || !env.PUBLIC_SITE_URL) return Response.json({ error: "Pagamento online ainda não está configurado. Escolhe pagamento na entrega/recolha ou contacta o estabelecimento." }, { status: 503 });
      const params = new URLSearchParams();
      params.set("mode","payment"); params.set("success_url",env.PUBLIC_SITE_URL+"/?payment=success&order="+orderNumber); params.set("cancel_url",env.PUBLIC_SITE_URL+"/?payment=cancelled");
      params.set("metadata[order_number]",orderNumber);
      safeItems.forEach((item,i)=>{params.set("line_items["+i+"][price_data][currency]","eur");params.set("line_items["+i+"][price_data][unit_amount]",String(Math.round(item.price*100)));params.set("line_items["+i+"][price_data][product_data][name]",item.name);params.set("line_items["+i+"][quantity]","1");});
      const stripe = await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY,"Content-Type":"application/x-www-form-urlencoded"},body:params});
      const session = await stripe.json();
      if (!stripe.ok) return Response.json({error:"Não foi possível iniciar o pagamento online."},{status:502});
      await env.DB.prepare("UPDATE orders SET stripe_session_id=? WHERE order_number=?").bind(session.id,orderNumber).run();
      return Response.json({order_number:orderNumber,checkout_url:session.url});
    }
    return Response.json({ order_number:orderNumber, total:Number(total.toFixed(2)), status:"pending" }, { status:201 });
  } catch (error) {
    return Response.json({ error:error.message || "Erro ao criar encomenda." }, { status:400 });
  }
}