-- ============================================
-- AGROTEC UNIVERSAL - SCHEMA MULTI-TENANT
-- ============================================

-- 1. TABELA DE FAZENDAS (TENANTS)
CREATE TABLE IF NOT EXISTS fazendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    tipo_principal TEXT NOT NULL DEFAULT 'agricultura',
    -- tipo_principal: 'agricultura', 'pecuaria', 'piscicultura', 'apicultura', 'silvicultura', 'misto', 'outro'
    
    email_responsavel TEXT,
    nome_responsavel TEXT,
    telefone TEXT,
    endereco TEXT,
    
    logo_url TEXT,
    cor_tema TEXT DEFAULT '#1f8d39',
    
    plano TEXT DEFAULT 'free',
    -- plano: 'free', 'basic', 'enterprise'
    
    usuarios_limite INTEGER DEFAULT 3,
    
    status TEXT DEFAULT 'ativo',
    -- status: 'ativo', 'inativo', 'cancelado'
    
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_cancelamento DATETIME
);

-- 2. TABELA DE SETORES (CUSTOMIZÁVEIS)
CREATE TABLE IF NOT EXISTS setores_agrotec (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fazenda_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL,
    -- tipo: 'agricultura', 'pecuaria', 'piscicultura', 'apicultura', 'silvicultura', 'custom'
    
    descricao TEXT,
    cor TEXT DEFAULT '#3498db',
    icone TEXT,
    
    ativo BOOLEAN DEFAULT 1,
    ordem INTEGER DEFAULT 0,
    
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY(fazenda_id) REFERENCES fazendas(id) ON DELETE CASCADE,
    UNIQUE(fazenda_id, nome)
);

-- 3. TABELA DE ÁREAS/TALHÕES/PISCINAS/ETC
CREATE TABLE IF NOT EXISTS areas_agrotec (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fazenda_id INTEGER NOT NULL,
    setor_id INTEGER NOT NULL,
    
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL,
    -- tipo: 'talhao', 'piscina', 'colmeia', 'estufa', 'area_cultivo', 'pastagem', 'galpao', 'custom'
    
    tamanho REAL,
    unidade TEXT,
    -- unidade: 'hectares', 'metros', 'litros', 'unidades', 'km2'
    
    descricao TEXT,
    localizacao TEXT,
    
    ativo BOOLEAN DEFAULT 1,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY(fazenda_id) REFERENCES fazendas(id) ON DELETE CASCADE,
    FOREIGN KEY(setor_id) REFERENCES setores_agrotec(id) ON DELETE CASCADE
);

-- 4. TABELA DE PRODUTOS (CUSTOMIZÁVEIS)
CREATE TABLE IF NOT EXISTS produtos_agrotec (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fazenda_id INTEGER NOT NULL,
    setor_id INTEGER NOT NULL,
    
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL,
    -- tipo: 'vegetal', 'animal', 'insumo', 'derivado', 'servico'
    
    unidade TEXT NOT NULL,
    -- unidade: 'kg', 'litros', 'unidades', 'sacas', 'caixas', 'metros', 'horas'
    
    descricao TEXT,
    
    ativo BOOLEAN DEFAULT 1,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY(fazenda_id) REFERENCES fazendas(id) ON DELETE CASCADE,
    FOREIGN KEY(setor_id) REFERENCES setores_agrotec(id) ON DELETE CASCADE
);

-- 5. TABELA DE CONFIGURAÇÃO DE TEMPLATES
CREATE TABLE IF NOT EXISTS templates_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_atividade TEXT UNIQUE,
    -- tipo_atividade: 'agricultura', 'pecuaria', 'piscicultura', 'apicultura', 'silvicultura'
    
    setores_padrao TEXT, -- JSON array
    areas_tipos TEXT, -- JSON array
    produtos_tipos TEXT, -- JSON array
    manejos_padrao TEXT, -- JSON array
    relatorios_relevantes TEXT, -- JSON array
    
    descricao TEXT,
    icone TEXT,
    cor TEXT DEFAULT '#3498db'
);

-- 6. ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_fazendas_status ON fazendas(status);
CREATE INDEX IF NOT EXISTS idx_setores_fazenda ON setores_agrotec(fazenda_id);
CREATE INDEX IF NOT EXISTS idx_areas_fazenda ON areas_agrotec(fazenda_id);
CREATE INDEX IF NOT EXISTS idx_areas_setor ON areas_agrotec(setor_id);
CREATE INDEX IF NOT EXISTS idx_produtos_fazenda ON produtos_agrotec(fazenda_id);
CREATE INDEX IF NOT EXISTS idx_produtos_setor ON produtos_agrotec(setor_id);

-- ============================================
-- TEMPLATES PRÉ-CONFIGURADOS
-- ============================================

INSERT OR IGNORE INTO templates_config (tipo_atividade, setores_padrao, areas_tipos, produtos_tipos, manejos_padrao, descricao, icone, cor) VALUES
('agricultura',
 '[{"nome": "Culturas", "tipo": "agricultura"}, {"nome": "Administrativo", "tipo": "custom"}]',
 '["talhao", "area_cultivo"]',
 '["vegetal", "insumo"]',
 '["Limpeza", "Plantio", "Irrigação", "Adubação", "Capina", "Defensivo", "Colheita", "Armazenamento"]',
 'Agricultura - Grãos, Frutas, Hortaliças',
 '🌾',
 '#2ecc71'),

('pecuaria',
 '[{"nome": "Rebanho", "tipo": "pecuaria"}, {"nome": "Administrativo", "tipo": "custom"}]',
 '["pastagem", "galpao"]',
 '["animal", "insumo"]',
 '["Alimentação", "Limpeza", "Vacinação", "Vermifugação", "Ordenha", "Veterinário"]',
 'Pecuária - Gado, Ovelhas, Cabras',
 '🐄',
 '#8b4513'),

('piscicultura',
 '[{"nome": "Piscinas", "tipo": "piscicultura"}, {"nome": "Alimentação", "tipo": "custom"}, {"nome": "Administrativo", "tipo": "custom"}]',
 '["piscina"]',
 '["animal", "insumo"]',
 '["Alimentação", "Limpeza da piscina", "Troca de água", "Teste de qualidade", "Despesca", "Medição"]',
 'Piscicultura - Peixes, Camarões',
 '🐟',
 '#3498db'),

('apicultura',
 '[{"nome": "Colmeias", "tipo": "apicultura"}, {"nome": "Extração", "tipo": "custom"}, {"nome": "Administrativo", "tipo": "custom"}]',
 '["colmeia"]',
 '["animal", "derivado"]',
 '["Inspeção", "Alimentação", "Divisão de colmeias", "Tratamento", "Coleta de mel"]',
 'Apicultura - Abelhas, Mel',
 '🐝',
 '#ffd700'),

('silvicultura',
 '[{"nome": "Florestas", "tipo": "silvicultura"}, {"nome": "Administrativo", "tipo": "custom"}]',
 '["area_cultivo"]',
 '["vegetal", "insumo"]',
 '["Plantio", "Tratos silviculturais", "Limpeza", "Colheita", "Armazenamento"]',
 'Silvicultura - Madeira, Reflorestamento',
 '🌳',
 '#27ae60');

-- ============================================
-- ADICIONAR tenant_id ÀS TABELAS EXISTENTES
-- ============================================
-- (Próximos passos: Migrations para adicionar tenant_id às tabelas atuais)

