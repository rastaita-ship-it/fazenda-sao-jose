import Database from "better-sqlite3";
import { mkdir } from "fs/promises";
import { dirname } from "path";

/**
 * AGROTEC UNIVERSAL - Inicialização do Banco Multi-Tenant
 * Este arquivo cria as tabelas necessárias para suportar múltiplas fazendas
 * com diferentes tipos de atividades agrícolas.
 */

export function initAgroTecDB(db: Database.Database) {
  // 1. Criar tabela de FAZENDAS (tenants)
  db.exec(`
    CREATE TABLE IF NOT EXISTS fazendas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      tipo_principal TEXT NOT NULL DEFAULT 'agricultura',

      email_responsavel TEXT,
      nome_responsavel TEXT,
      telefone TEXT,
      endereco TEXT,

      logo_url TEXT,
      cor_tema TEXT DEFAULT '#1f8d39',

      plano TEXT DEFAULT 'free',
      usuarios_limite INTEGER DEFAULT 3,
      status TEXT DEFAULT 'ativo',

      data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
      data_cancelamento DATETIME
    );
  `);

  // 2. Criar tabela de SETORES (customizáveis)
  db.exec(`
    CREATE TABLE IF NOT EXISTS setores_agrotec (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fazenda_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      descricao TEXT,
      cor TEXT DEFAULT '#3498db',
      icone TEXT,
      ativo BOOLEAN DEFAULT 1,
      ordem INTEGER DEFAULT 0,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY(fazenda_id) REFERENCES fazendas(id) ON DELETE CASCADE,
      UNIQUE(fazenda_id, nome)
    );
  `);

  // 3. Criar tabela de ÁREAS
  db.exec(`
    CREATE TABLE IF NOT EXISTS areas_agrotec (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fazenda_id INTEGER NOT NULL,
      setor_id INTEGER NOT NULL,

      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      tamanho REAL,
      unidade TEXT,
      descricao TEXT,
      localizacao TEXT,

      ativo BOOLEAN DEFAULT 1,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY(fazenda_id) REFERENCES fazendas(id) ON DELETE CASCADE,
      FOREIGN KEY(setor_id) REFERENCES setores_agrotec(id) ON DELETE CASCADE
    );
  `);

  // 4. Criar tabela de PRODUTOS
  db.exec(`
    CREATE TABLE IF NOT EXISTS produtos_agrotec (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fazenda_id INTEGER NOT NULL,
      setor_id INTEGER NOT NULL,

      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      unidade TEXT NOT NULL,
      descricao TEXT,

      ativo BOOLEAN DEFAULT 1,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY(fazenda_id) REFERENCES fazendas(id) ON DELETE CASCADE,
      FOREIGN KEY(setor_id) REFERENCES setores_agrotec(id) ON DELETE CASCADE
    );
  `);

  // 5. Criar tabela de TEMPLATES
  db.exec(`
    CREATE TABLE IF NOT EXISTS templates_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo_atividade TEXT UNIQUE,
      setores_padrao TEXT,
      areas_tipos TEXT,
      produtos_tipos TEXT,
      manejos_padrao TEXT,
      relatorios_relevantes TEXT,
      descricao TEXT,
      icone TEXT,
      cor TEXT DEFAULT '#3498db'
    );
  `);

  // 6. Inserir templates padrão
  const templates = [
    {
      tipo: "agricultura",
      descricao: "Agricultura - Grãos, Frutas, Hortaliças",
      icone: "🌾",
      cor: "#2ecc71",
      setores: [
        { nome: "Culturas", tipo: "agricultura" },
        { nome: "Administrativo", tipo: "custom" },
      ],
      areas: ["talhao", "area_cultivo"],
      produtos: ["vegetal", "insumo"],
      manejos: [
        "Limpeza",
        "Plantio",
        "Irrigação",
        "Adubação",
        "Capina",
        "Defensivo",
        "Colheita",
        "Armazenamento",
      ],
    },
    {
      tipo: "pecuaria",
      descricao: "Pecuária - Gado, Ovelhas, Cabras",
      icone: "🐄",
      cor: "#8b4513",
      setores: [
        { nome: "Rebanho", tipo: "pecuaria" },
        { nome: "Administrativo", tipo: "custom" },
      ],
      areas: ["pastagem", "galpao"],
      produtos: ["animal", "insumo"],
      manejos: [
        "Alimentação",
        "Limpeza",
        "Vacinação",
        "Vermifugação",
        "Ordenha",
        "Veterinário",
      ],
    },
    {
      tipo: "piscicultura",
      descricao: "Piscicultura - Peixes, Camarões",
      icone: "🐟",
      cor: "#3498db",
      setores: [
        { nome: "Piscinas", tipo: "piscicultura" },
        { nome: "Alimentação", tipo: "custom" },
        { nome: "Administrativo", tipo: "custom" },
      ],
      areas: ["piscina"],
      produtos: ["animal", "insumo"],
      manejos: [
        "Alimentação",
        "Limpeza da piscina",
        "Troca de água",
        "Teste de qualidade",
        "Despesca",
        "Medição",
      ],
    },
    {
      tipo: "apicultura",
      descricao: "Apicultura - Abelhas, Mel",
      icone: "🐝",
      cor: "#ffd700",
      setores: [
        { nome: "Colmeias", tipo: "apicultura" },
        { nome: "Extração", tipo: "custom" },
        { nome: "Administrativo", tipo: "custom" },
      ],
      areas: ["colmeia"],
      produtos: ["animal", "derivado"],
      manejos: [
        "Inspeção",
        "Alimentação",
        "Divisão de colmeias",
        "Tratamento",
        "Coleta de mel",
      ],
    },
    {
      tipo: "silvicultura",
      descricao: "Silvicultura - Madeira, Reflorestamento",
      icone: "🌳",
      cor: "#27ae60",
      setores: [
        { nome: "Florestas", tipo: "silvicultura" },
        { nome: "Administrativo", tipo: "custom" },
      ],
      areas: ["area_cultivo"],
      produtos: ["vegetal", "insumo"],
      manejos: [
        "Plantio",
        "Tratos silviculturais",
        "Limpeza",
        "Colheita",
        "Armazenamento",
      ],
    },
  ];

  const insertTemplate = db.prepare(`
    INSERT OR IGNORE INTO templates_config
    (tipo_atividade, descricao, icone, cor, setores_padrao, areas_tipos, produtos_tipos, manejos_padrao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const t of templates) {
    insertTemplate.run(
      t.tipo,
      t.descricao,
      t.icone,
      t.cor,
      JSON.stringify(t.setores),
      JSON.stringify(t.areas),
      JSON.stringify(t.produtos),
      JSON.stringify(t.manejos)
    );
  }

  // 7. Criar índices
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_fazendas_status ON fazendas(status);
    CREATE INDEX IF NOT EXISTS idx_setores_fazenda ON setores_agrotec(fazenda_id);
    CREATE INDEX IF NOT EXISTS idx_areas_fazenda ON areas_agrotec(fazenda_id);
    CREATE INDEX IF NOT EXISTS idx_areas_setor ON areas_agrotec(setor_id);
    CREATE INDEX IF NOT EXISTS idx_produtos_fazenda ON produtos_agrotec(fazenda_id);
    CREATE INDEX IF NOT EXISTS idx_produtos_setor ON produtos_agrotec(setor_id);
  `);

  console.log("✅ AgroTec Universal DB initialized successfully");
}

// Funções auxiliares para gerenciar fazendas

export function criarFazenda(
  db: Database.Database,
  dados: {
    nome: string;
    tipo_principal: string;
    email_responsavel: string;
    nome_responsavel: string;
    plano?: string;
  }
) {
  const insert = db.prepare(`
    INSERT INTO fazendas (nome, tipo_principal, email_responsavel, nome_responsavel, plano)
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = insert.run(
    dados.nome,
    dados.tipo_principal,
    dados.email_responsavel,
    dados.nome_responsavel,
    dados.plano || "free"
  );

  return result.lastInsertRowid;
}

export function aplicarTemplate(
  db: Database.Database,
  fazenda_id: number,
  tipo_atividade: string
) {
  // Buscar template
  const template = db
    .prepare(`SELECT * FROM templates_config WHERE tipo_atividade = ?`)
    .get(tipo_atividade) as any;

  if (!template) {
    throw new Error(`Template não encontrado: ${tipo_atividade}`);
  }

  // Criar setores baseado no template
  const setores = JSON.parse(template.setores_padrao);
  const insertSetor = db.prepare(`
    INSERT INTO setores_agrotec (fazenda_id, nome, tipo, cor, icone)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const s of setores) {
    insertSetor.run(
      fazenda_id,
      s.nome,
      s.tipo,
      template.cor,
      template.icone
    );
  }

  console.log(
    `✅ Template "${tipo_atividade}" aplicado à fazenda ${fazenda_id}`
  );
}
