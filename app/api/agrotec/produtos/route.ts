import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ehAdminLogado } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    if (!ehAdminLogado(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const fazenda_id = searchParams.get("fazenda_id");
    const setor_id = searchParams.get("setor_id");

    if (!fazenda_id) {
      return NextResponse.json({ error: "fazenda_id obrigatório" }, { status: 400 });
    }

    let query = "SELECT * FROM produtos_agrotec WHERE fazenda_id = ? AND ativo = 1";
    const params: any[] = [fazenda_id];

    if (setor_id) {
      query += " AND setor_id = ?";
      params.push(setor_id);
    }

    query += " ORDER BY nome";
    const produtos = db.prepare(query).all(...params);

    return NextResponse.json(produtos);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!ehAdminLogado(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { fazenda_id, setor_id, nome, tipo, unidade, descricao } = body;

    if (!fazenda_id || !setor_id || !nome || !tipo || !unidade) {
      return NextResponse.json(
        { error: "Campos obrigatórios faltando" },
        { status: 400 }
      );
    }

    const insert = db.prepare(`
      INSERT INTO produtos_agrotec (fazenda_id, setor_id, nome, tipo, unidade, descricao, ativo)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);

    const result = insert.run(fazenda_id, setor_id, nome, tipo, unidade, descricao || "");

    return NextResponse.json(
      {
        id: result.lastInsertRowid,
        nome,
        tipo,
        unidade,
        mensagem: "Produto criado com sucesso",
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
