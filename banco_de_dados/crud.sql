-- CRUD da Oficina Mecânica (os "?" são os valores que o Python envia)

-- ========== CREATE ==========
INSERT INTO clientes (nome, telefone) VALUES (?, ?);
INSERT INTO veiculos (placa, modelo, cliente_id) VALUES (?, ?, ?);
INSERT INTO ordens_servico (veiculo_id, descricao, valor, mao_de_obra, pecas, data_abertura)
VALUES (?, ?, ?, ?, ?, ?);

-- ========== READ ==========
-- Veículos com o dono
SELECT v.id, v.placa, v.modelo, c.nome, c.telefone
FROM veiculos v JOIN clientes c ON v.cliente_id = c.id;

-- Ordens com placa e cliente (mais recentes primeiro)
SELECT o.id, v.placa, c.nome AS cliente, o.descricao, o.valor, o.status
FROM ordens_servico o
JOIN veiculos v ON o.veiculo_id = v.id
JOIN clientes c ON v.cliente_id = c.id
ORDER BY o.id DESC;

-- Ordens de um status
SELECT * FROM ordens_servico WHERE status = ?;

-- ========== UPDATE ==========
UPDATE ordens_servico SET status = ?, data_conclusao = ? WHERE id = ?;
UPDATE veiculos SET modelo = ? WHERE id = ?;
UPDATE clientes SET nome = ?, telefone = ? WHERE id = ?;

-- ========== DELETE ==========
-- Ordem: pode apagar direto.
DELETE FROM ordens_servico WHERE id = ?;
-- Veículo: apague antes as ordens dele (chave estrangeira).
DELETE FROM ordens_servico WHERE veiculo_id = ?;
DELETE FROM veiculos WHERE id = ?;
-- Cliente: só se não tiver veículos.
DELETE FROM clientes WHERE id = ? AND NOT EXISTS (SELECT 1 FROM veiculos WHERE cliente_id = clientes.id);
