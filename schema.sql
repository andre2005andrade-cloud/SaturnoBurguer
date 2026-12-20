CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  fulfilment TEXT NOT NULL CHECK (fulfilment IN ('pickup','delivery')),
  address TEXT,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash','online')),
  requested_time TEXT,
  notes TEXT,
  items_json TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  stripe_session_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('burgers','menus','combos','extras')),
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO products(name,category,description,price_cents,sort_order) VALUES
('Plutão','burgers','120 g de carne, alface, tomate e ketchup.',850,1),
('Clássico Saturno','burgers','Carne 120 g, queijo gouda, alface e maionese verde artesanal.',1000,2),
('Titã','burgers','Carne 120 g, gouda, fiambre, ovo e maionese verde.',1160,3),
('BigBang Bacon','burgers','Duas carnes, cheddar, bacon e molho barbecue.',1390,4),
('Pandora','burgers','Frango, gouda, bacon e cream cheese.',1390,5),
('Netuno','burgers','Hambúrguer especial da casa.',1350,6),
('Saturno Supremo','burgers','Picanha, gouda, cebola crocante e maionese verde.',1850,7),
('Menu Plutão','menus','Plutão + Batata Trovão + bebida.',1430,8),
('Menu Clássico Saturno','menus','Clássico + batata + bebida.',1590,9),
('Menu Titã','menus','Titã + batata + bebida.',1740,10),
('Menu BigBang Bacon','menus','BigBang Bacon + batata + bebida.',1970,11),
('Menu Pandora','menus','Pandora + batata + bebida.',1970,12),
('Combo Galáxia','combos','2 BigBang Bacon + box de batata + bebida 1 L.',3540,13),
('Combo Foguete','combos','2 baguetes + box de batata + bebida.',2470,14),
('Combo Clássico','combos','2 Clássico Saturno + box de batata + bebida 1 L.',2770,15),
('Cachorro Espacial','extras','Salsicha, queijo, batata palha, ketchup e mostarda.',930,16),
('Batata Trovão','extras','Acompanhamento de batata.',470,17),
('Meteoritos de Frango','extras','Acompanhamento.',770,18),
('Meteoritos de Queijo','extras','Acompanhamento.',770,19),
('Anéis de Saturno','extras','Acompanhamento.',770,20),
('Maionese verde','extras','Dose individual.',100,21),
('Molho barbecue','extras','Dose individual.',100,22);
