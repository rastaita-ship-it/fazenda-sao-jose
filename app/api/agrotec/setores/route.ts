import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ehAdminLogado } from "@/lib/auth-helpers";

// SECURITY: Validar se fazenda existe e é acessível
function validarAcesso(fazenda_id: string | number) {
  const fazenda = db
    .prepare("SELECT id, status FROM fazendas WHERE id = ?")
    .get(fazenda_id) as { id: number; status: string } | undefined;
  return fazenda && fazenda.status === "ativo";
}

/**
 * GET /api/agrotec/setores?fazenda_id=1
 * Listar setores de uma fazenda
 * SECURITY: Valida que a fazenda existe e está ativa
 */
export async function GET(req: NextRequest) {
  try {
    // SECURITY: Autenticação obrigatória
    if (!ehAdminLogado(req)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const fazenda_id = searchParams.get("fazenda_id");

    if (!fazenda_id) {
      return NextResponse.json(
        { error: "fazenda_id é obrigatório" },
        { status: 400 }
      );
    }

    // SECURITY: Validar acesso à fazenda
    if (!validarAcesso(fazenda_id)) {
      return NextResponse.json(
        { error: "Forbidden: Acesso negado à fazenda" },
        { status: 403 }
      );
    }

    // SECURITY: Selecionar apenas colunas necessárias
    const setores = db
      .prepare(
        `SELECT id, fazenda_id, nome, tipo, descricao, cor, ativo, data_criacao
         FROM setores_agrotec
         WHERE fazenda_id = ? AND ativo = 1
         ORDER BY ordem, nome`
      )
      .all(fazenda_id);

    return NextResponse.json(setores);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

/**
 * POST /api/agrotec/setores
 * Adicionar novo setor a uma fazenda
 * SECURITY: Valida que a fazenda existe antes de inserir
 */
export async function POST(req: NextRequest) {
  try {
    // SECURITY: Autenticação obrigatória
    if (!ehAdminLogado(req)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { fazenda_id, nome, tipo, descricao, cor } = body;

    if (!fazenda_id || !nome || !tipo) {
      return NextResponse.json(
        { error: "fazenda_id, nome e tipo são obrigatórios" },
        { status: 400 }
      );
    }

    // SECURITY: Validar acesso à fazenda (impede IDOR)
    if (!validarAcesso(fazenda_id)) {
      return NextResponse.json(
        { error: "Forbidden: Acesso negado à fazenda" },
        { status: 403 }
      );
    }

    // SECURITY: Validar entrada (previne injection)
    if (typeof nome !== "string" || typeof tipo !== "string") {
      return NextResponse.json(
        { error: "nome e tipo devem ser strings" },
        { status: 400 }
      );
    }

    const insert = db.prepare(`
      INSERT INTO setores_agrotec (fazenda_id, nome, tipo, descricao, cor, ativo)
      VALUES (?, ?, ?, ?, ?, 1)
    `);

    const result = insert.run(
      fazenda_id,
      nome.trim(),
      tipo.trim(),
      (descricao || "").toString().trim(),
      cor || "#3498db"
    );

    return NextResponse.json(
      {
        id: result.lastInsertRowid,
        fazenda_id,
        nome,
        tipo,
        descricao,
        cor: cor || "#3498db",
        ativo: true,
        mensagem: "Setor criado com sucesso!",
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
