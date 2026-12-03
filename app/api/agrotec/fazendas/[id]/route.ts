import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ehAdminLogado } from "@/lib/auth-helpers";
import { timingSafeEqual } from "crypto";

/**
 * GET /api/agrotec/fazendas/[id]
 * Obter detalhes de uma fazenda específica
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // SECURITY: Ambos session + admin token obrigatórios
    if (!ehAdminLogado(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminToken = req.headers.get("x-admin-token");
    if (!adminToken || !process.env.ADMIN_TOKEN) {
      return NextResponse.json(
        { error: "Admin token required" },
        { status: 403 }
      );
    }

    try {
      const tokenBuffer = Buffer.from(adminToken);
      const expectedBuffer = Buffer.from(process.env.ADMIN_TOKEN);
      if (!timingSafeEqual(tokenBuffer, expectedBuffer)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const fazendaId = parseInt(id);

    // SECURITY: Validar ID é número
    if (isNaN(fazendaId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const fazenda = db
      .prepare("SELECT id, nome, tipo_principal, plano, status, email_responsavel, nome_responsavel, data_cadastro FROM fazendas WHERE id = ? AND status = 'ativo'")
      .get(fazendaId) as any;

    if (!fazenda) {
      return NextResponse.json({ error: "Fazenda não encontrada" }, { status: 404 });
    }

    // Buscar setores da fazenda
    const setores = db
      .prepare("SELECT COUNT(*) as total FROM setores_agrotec WHERE fazenda_id = ? AND ativo = 1")
      .get(fazendaId) as { total: number };

    // Buscar áreas
    const areas = db
      .prepare("SELECT COUNT(*) as total FROM areas_agrotec WHERE fazenda_id = ? AND ativo = 1")
      .get(fazendaId) as { total: number };

    return NextResponse.json({
      ...fazenda,
      setores_total: setores.total,
      areas_total: areas.total,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

/**
 * PUT /api/agrotec/fazendas/[id]
 * Atualizar dados da fazenda
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // SECURITY: Ambos session + admin token obrigatórios
    if (!ehAdminLogado(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminToken = req.headers.get("x-admin-token");
    if (!adminToken || !process.env.ADMIN_TOKEN) {
      return NextResponse.json(
        { error: "Admin token required" },
        { status: 403 }
      );
    }

    try {
      const tokenBuffer = Buffer.from(adminToken);
      const expectedBuffer = Buffer.from(process.env.ADMIN_TOKEN);
      if (!timingSafeEqual(tokenBuffer, expectedBuffer)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const fazendaId = parseInt(id);

    if (isNaN(fazendaId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const body = await req.json();
    const { nome, tipo_principal, email_responsavel, nome_responsavel } = body;

    if (!nome && !tipo_principal && !email_responsavel && !nome_responsavel) {
      return NextResponse.json(
        { error: "Nenhum campo para atualizar" },
        { status: 400 }
      );
    }

    // SECURITY: Validar entrada
    if (tipo_principal && !["agricultura", "pecuaria", "piscicultura", "apicultura", "silvicultura", "misto", "outro"].includes(tipo_principal)) {
      return NextResponse.json({ error: "tipo_principal inválido" }, { status: 400 });
    }
    if (email_responsavel && !email_responsavel.includes("@")) {
      return NextResponse.json({ error: "email_responsavel inválido" }, { status: 400 });
    }

    const update = db.prepare(`
      UPDATE fazendas
      SET
        nome = COALESCE(?, nome),
        tipo_principal = COALESCE(?, tipo_principal),
        email_responsavel = COALESCE(?, email_responsavel),
        nome_responsavel = COALESCE(?, nome_responsavel)
      WHERE id = ?
    `);

    update.run(nome, tipo_principal, email_responsavel, nome_responsavel, fazendaId);

    return NextResponse.json({
      id: fazendaId,
      mensagem: "Fazenda atualizada com sucesso",
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

/**
 * DELETE /api/agrotec/fazendas/[id]
 * Desativar uma fazenda
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // SECURITY: Ambos session + admin token obrigatórios
    if (!ehAdminLogado(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminToken = req.headers.get("x-admin-token");
    if (!adminToken || !process.env.ADMIN_TOKEN) {
      return NextResponse.json(
        { error: "Admin token required" },
        { status: 403 }
      );
    }

    try {
      const tokenBuffer = Buffer.from(adminToken);
      const expectedBuffer = Buffer.from(process.env.ADMIN_TOKEN);
      if (!timingSafeEqual(tokenBuffer, expectedBuffer)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const fazendaId = parseInt(id);

    if (isNaN(fazendaId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const update = db.prepare(`
      UPDATE fazendas
      SET status = 'cancelado', data_cancelamento = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    update.run(fazendaId);

    return NextResponse.json({
      id: fazendaId,
      mensagem: "Fazenda desativada",
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
