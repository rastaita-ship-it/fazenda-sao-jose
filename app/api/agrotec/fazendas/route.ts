import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { criarFazenda, aplicarTemplate } from "@/lib/db-agrotec-init";

/**
 * GET /api/agrotec/fazendas
 * Lista todas as fazendas (admin apenas)
 * SECURITY: Requer admin token no header X-Admin-Token
 */
export async function GET(req: NextRequest) {
  try {
    // SECURITY: Autenticação obrigatória
    const adminToken = req.headers.get("x-admin-token");
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return NextResponse.json(
        { error: "Unauthorized: Admin token required" },
        { status: 403 }
      );
    }

    // SECURITY: Selecionar apenas colunas necessárias (nunca *)
    const fazendas = db
      .prepare(
        `SELECT id, nome, tipo_principal, plano, status, email_responsavel, nome_responsavel, data_cadastro
         FROM fazendas
         WHERE status = 'ativo'
         ORDER BY data_cadastro DESC`
      )
      .all();
    return NextResponse.json(fazendas);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

/**
 * POST /api/agrotec/fazendas
 * Criar nova fazenda
 */
export async function POST(req: NextRequest) {
  try {
    // SECURITY: Autenticação obrigatória
    const adminToken = req.headers.get("x-admin-token");
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return NextResponse.json(
        { error: "Unauthorized: Admin token required" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const { nome, tipo_principal, email_responsavel, nome_responsavel } = body;

    if (!nome || !tipo_principal) {
      return NextResponse.json(
        { error: "Nome e tipo_principal são obrigatórios" },
        { status: 400 }
      );
    }

    // Criar fazenda
    const fazenda_id = criarFazenda(db, {
      nome,
      tipo_principal,
      email_responsavel,
      nome_responsavel,
      plano: "free",
    });

    // Aplicar template padrão
    try {
      aplicarTemplate(db, Number(fazenda_id), tipo_principal);
    } catch (e) {
      console.error("Erro ao aplicar template:", e);
    }

    return NextResponse.json(
      {
        id: fazenda_id,
        nome,
        tipo_principal,
        plano: "free",
        status: "ativo",
        mensagem: "Fazenda criada com sucesso! Template aplicado.",
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
