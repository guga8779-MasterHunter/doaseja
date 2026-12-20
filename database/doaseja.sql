
-- ============================================
-- PROJETO: DOASE.JA
-- BANCO DE DADOS: doaseja
-- VERSAO: MySQL 8.0
-- ============================================

-- 1. CRIACAO DO BANCO
CREATE DATABASE IF NOT EXISTS doaseja
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE doaseja;

-- ============================================
-- 2. TABELA: USUARIO
-- ============================================

CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    estado CHAR(2) NOT NULL,
    tipo_usuario VARCHAR(20) NOT NULL DEFAULT 'COMUM',
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_usuario_tipo
        CHECK (tipo_usuario IN ('COMUM', 'ADMIN'))
);

-- ============================================
-- 3. TABELA: CATEGORIA
-- ============================================

CREATE TABLE categoria (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(80) NOT NULL UNIQUE,
    descricao VARCHAR(255)
);

-- ============================================
-- 4. TABELA: DOACAO
-- ============================================

CREATE TABLE doacao (
    id_doacao INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    descricao TEXT NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    estado CHAR(2) NOT NULL,
    bairro VARCHAR(100) NOT NULL,
    status_doacao VARCHAR(20) NOT NULL DEFAULT 'DISPONIVEL',
    status_publicacao VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    data_publicacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_usuario INT NOT NULL,
    id_categoria INT NOT NULL,

    CONSTRAINT fk_doacao_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CONSTRAINT fk_doacao_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categoria(id_categoria),

    CONSTRAINT chk_doacao_status
        CHECK (status_doacao IN (
            'DISPONIVEL',
            'RESERVADA',
            'DOADA',
            'ADOTADA'
        )),

    CONSTRAINT chk_publicacao_status
        CHECK (status_publicacao IN (
            'PENDENTE',
            'APROVADA',
            'REJEITADA'
        ))
);

-- ============================================
-- 5. TABELA: IMAGEM_DOACAO
-- ============================================

CREATE TABLE imagem_doacao (
    id_imagem INT AUTO_INCREMENT PRIMARY KEY,
    url_imagem VARCHAR(500) NOT NULL,
    id_doacao INT NOT NULL,

    CONSTRAINT fk_imagem_doacao
        FOREIGN KEY (id_doacao)
        REFERENCES doacao(id_doacao)
        ON DELETE CASCADE
);

-- ============================================
-- 6. INSERCAO DE USUARIOS DE TESTE
-- ============================================

INSERT INTO usuario
(nome, email, senha, telefone, cidade, estado, tipo_usuario)
VALUES
('clara prestes', 'clara@email.com', 'HASH_DE_TESTE_ANA',
 '(41) 99999-1001', 'Curitiba', 'PR', 'COMUM'),

('Carlos Santos', 'carlos@email.com', 'HASH_DE_TESTE_CARLOS',
 '(41) 99999-1002', 'Curitiba', 'PR', 'COMUM'),

('Mariana Lima', 'mariana@email.com', 'HASH_DE_TESTE_MARIANA',
 '(41) 99999-1003', 'São José dos Pinhais', 'PR', 'COMUM'),

('Administrador', 'admin@doaseja.com', 'HASH_DE_TESTE_ADMIN',
 '(41) 99999-1000', 'Curitiba', 'PR', 'ADMIN');

-- ============================================
-- 7. INSERCAO DE CATEGORIAS
-- ============================================

INSERT INTO categoria (nome, descricao)
VALUES
('Moveis e eletrodomesticos', 'Moveis e aparelhos domesticos'),
('Roupas e calcados', 'Roupas, sapatos e acessorios'),
('Utensilios domesticos', 'Objetos utilizados em casa'),
('Eletronicos', 'Computadores, celulares e outros eletronicos'),
('Livros e materiais escolares', 'Livros, cadernos e materiais de estudo'),
('Brinquedos', 'Brinquedos e jogos'),
('Animais para adocao', 'Animais que procuram um novo lar'),
('Outros', 'Itens que nao se encaixam nas demais categorias');

-- ============================================
-- 8. INSERCAO DE DOACOES
-- ============================================

INSERT INTO doacao
(titulo, descricao, cidade, estado, bairro,
 status_doacao, status_publicacao, id_usuario, id_categoria)
VALUES
('Sofa de dois lugares',
 'Sofa usado em bom estado de conservacao.',
 'Curitiba', 'PR', 'Centro',
 'DISPONIVEL', 'APROVADA', 1, 1),

('Roupas infantis',
 'Lote de roupas infantis em bom estado.',
 'Curitiba', 'PR', 'Agua Verde',
 'DISPONIVEL', 'APROVADA', 2, 2),

('Livros escolares',
 'Livros didaticos para estudantes do ensino medio.',
 'Sao Jose dos Pinhais', 'PR', 'Centro',
 'RESERVADA', 'APROVADA', 3, 5),

('Cachorro para adocao',
 'Filhote procurando uma familia responsavel.',
 'Curitiba', 'PR', 'Bacacheri',
 'DISPONIVEL', 'PENDENTE', 1, 7);

-- ============================================
-- 9. INSERCAO DE IMAGENS
-- ============================================

INSERT INTO imagem_doacao (url_imagem, id_doacao)
VALUES
('imagens/sofa.jpg', 1),
('imagens/roupas-infantis-1.jpg', 2),
('imagens/roupas-infantis-2.jpg', 2),
('imagens/livros.jpg', 3),
('imagens/cachorro.jpg', 4);

-- ============================================
-- 10. CONSULTAS PARA VALIDACAO
-- ============================================

-- Consultar usuarios
SELECT * FROM usuario;

-- Consultar categorias
SELECT * FROM categoria;

-- Consultar doacoes
SELECT * FROM doacao;

-- Consultar imagens
SELECT * FROM imagem_doacao;

-- Consultar doacoes com usuario e categoria
SELECT
    d.id_doacao,
    d.titulo,
    d.cidade,
    d.estado,
    d.bairro,
    d.status_doacao,
    d.status_publicacao,
    u.nome AS doador,
    c.nome AS categoria
FROM doacao d
INNER JOIN usuario u
    ON d.id_usuario = u.id_usuario
INNER JOIN categoria c
    ON d.id_categoria = c.id_categoria;