-- DADOS FICTÍCIOS PARA TESTAR O BACKOFFICE
-- Executar APENAS numa base D1 de testes, depois de schema.sql.
-- Não inserir estes registos numa base usada para encomendas reais.
-- Os números SAT-TEST-* tornam os registos fáceis de identificar e remover.

INSERT OR IGNORE INTO orders (
  order_number, customer_name, customer_phone, fulfilment, address,
  payment_method, requested_time, notes, items_json, total_cents,
  status, payment_status, created_at
) VALUES
(
  'SAT-TEST-001', 'Joana Martins', '+351 910 000 001', 'pickup', '',
  'cash', 'Hoje, 20:00', 'Sem cebola, por favor.',
  '[{"name":"Clássico Saturno","price":10.00},{"name":"Batata Trovão","price":4.70}]',
  1470, 'pending', 'pay_on_collection', datetime('now','-15 minutes')
),
(
  'SAT-TEST-002', 'Miguel Costa', '+351 910 000 002', 'delivery', 'Rua dos Moinhos, Lourinhã',
  'cash', 'Hoje, 20:15', 'Tocar à campainha.',
  '[{"name":"BigBang Bacon","price":13.90},{"name":"Maionese verde","price":1.00}]',
  1490, 'confirmed', 'pay_on_collection', datetime('now','-35 minutes')
),
(
  'SAT-TEST-003', 'Inês Ferreira', '+351 910 000 003', 'pickup', '',
  'cash', 'Hoje, 20:30', '',
  '[{"name":"Menu Plutão","price":14.30}]',
  1430, 'preparing', 'pay_on_collection', datetime('now','-50 minutes')
),
(
  'SAT-TEST-004', 'Rui Almeida', '+351 910 000 004', 'delivery', 'Avenida de Angola, Lourinhã',
  'cash', 'Hoje, 20:45', 'Entregar na receção.',
  '[{"name":"Menu Titã","price":17.40},{"name":"Meteoritos de Queijo","price":7.70}]',
  2510, 'ready', 'pay_on_collection', datetime('now','-65 minutes')
),
(
  'SAT-TEST-005', 'Carolina Santos', '+351 910 000 005', 'delivery', 'Praia da Areia Branca, Lourinhã',
  'cash', 'Hoje, 21:00', '',
  '[{"name":"Combo Clássico","price":27.70}]',
  2770, 'out_for_delivery', 'pay_on_collection', datetime('now','-80 minutes')
),
(
  'SAT-TEST-006', 'Tiago Lopes', '+351 910 000 006', 'pickup', '',
  'cash', 'Hoje, 19:30', 'Pedido de teste concluído.',
  '[{"name":"Pandora","price":13.90},{"name":"Anéis de Saturno","price":7.70}]',
  2160, 'completed', 'paid', datetime('now','-120 minutes')
),
(
  'SAT-TEST-007', 'Beatriz Rocha', '+351 910 000 007', 'delivery', 'Rua de São Lourenço, Lourinhã',
  'online', 'Hoje, 21:15', 'Pagamento de teste não concluído.',
  '[{"name":"Saturno Supremo","price":18.50}]',
  1850, 'cancelled', 'failed', datetime('now','-150 minutes')
),
(
  'SAT-TEST-008', 'Daniel Ribeiro', '+351 910 000 008', 'pickup', '',
  'online', 'Hoje, 21:30', 'Simulação de pagamento online pendente. Não é uma transação real.',
  '[{"name":"Combo Galáxia","price":35.40}]',
  3540, 'pending', 'awaiting_payment', datetime('now','-5 minutes')
);

-- Para remover apenas os dados de teste:
-- DELETE FROM orders WHERE order_number LIKE 'SAT-TEST-%';
