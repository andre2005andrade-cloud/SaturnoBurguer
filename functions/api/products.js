const defaults = [
["Plutão","burgers","120 g de carne, alface, tomate e ketchup.",850],
["Clássico Saturno","burgers","Carne 120 g, queijo gouda, alface e maionese verde artesanal.",1000],
["Titã","burgers","Carne 120 g, gouda, fiambre, ovo e maionese verde.",1160],
["BigBang Bacon","burgers","Duas carnes, cheddar, bacon e molho barbecue.",1390],
["Pandora","burgers","Frango, gouda, bacon e cream cheese.",1390],
["Netuno","burgers","Hambúrguer especial da casa.",1350],
["Saturno Supremo","burgers","Picanha, gouda, cebola crocante e maionese verde.",1850],
["Menu Plutão","menus","Plutão + Batata Trovão + bebida.",1430],
["Menu Clássico Saturno","menus","Clássico + batata + bebida.",1590],
["Menu Titã","menus","Titã + batata + bebida.",1740],
["Menu BigBang Bacon","menus","BigBang Bacon + batata + bebida.",1970],
["Menu Pandora","menus","Pandora + batata + bebida.",1970],
["Combo Galáxia","combos","2 BigBang Bacon + box de batata + bebida 1 L.",3540],
["Combo Foguete","combos","2 baguetes + box de batata + bebida.",2470],
["Combo Clássico","combos","2 Clássico Saturno + box de batata + bebida 1 L.",2770],
["Cachorro Espacial","extras","Salsicha, queijo, batata palha, ketchup e mostarda.",930],
["Batata Trovão","extras","Acompanhamento de batata.",470],
["Meteoritos de Frango","extras","Acompanhamento.",770],
["Meteoritos de Queijo","extras","Acompanhamento.",770],
["Anéis de Saturno","extras","Acompanhamento.",770],
["Maionese verde","extras","Dose individual.",100],
["Molho barbecue","extras","Dose individual.",100]
];
export async function onRequestGet({ env }) {
  if (!env.DB) return Response.json({ products: defaults.map((p,i)=>({id:i+1,name:p[0],category:p[1],description:p[2],price_cents:p[3],active:1})) });
  const result = await env.DB.prepare("SELECT id,name,category,description,price_cents,active FROM products WHERE active=1 ORDER BY sort_order,id").all();
  return Response.json({ products: result.results || [] }, { headers: { "Cache-Control": "no-store" } });
}
