"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";

interface Fazenda {
  id: number;
  nome: string;
  tipo_principal: string;
  plano: string;
  status: string;
  nome_responsavel: string;
  email_responsavel: string;
  data_cadastro: string;
}

const EMOJI_TIPO = {
  agricultura: "🌾",
  pecuaria: "🐄",
  piscicultura: "🐟",
  apicultura: "🐝",
  silvicultura: "🌳",
  misto: "🌳",
  outro: "📍",
} as const;

export default function AgroTecDashboard() {
  const [fazendas, setFazendas] = useState<Fazenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    carregarFazendas();
  }, []);

  async function carregarFazendas() {
    try {
      setLoading(true);
      const response = await fetch("/api/agrotec/fazendas", {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.status === 403) {
        setError("Sem autorização. Apenas admins podem gerenciar fazendas.");
        return;
      }

      if (!response.ok) {
        throw new Error("Erro ao carregar fazendas");
      }

      const data = await response.json();
      setFazendas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-md pb-24">
      <Header titulo="AgroTec" subtitulo="Gestão multi-fazenda" />

      <div className="space-y-4 p-4">
        {/* Botão de nova fazenda */}
        <Link
          href="/agrotec/onboarding"
          className="block rounded-lg bg-green-600 px-4 py-3 text-center font-semibold text-white hover:bg-green-700 transition"
        >
          + Nova Fazenda
        </Link>

        {/* Loading */}
        {loading && (
          <div className="card text-center py-8">
            <p className="text-neutral-600">Carregando fazendas...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="card bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-red-800 text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Sem fazendas */}
        {!loading && !error && fazendas.length === 0 && (
          <div className="card text-center py-8 space-y-3">
            <div className="text-4xl">🌾</div>
            <p className="text-neutral-600">Nenhuma fazenda cadastrada</p>
            <p className="text-xs text-neutral-500">Comece criando sua primeira fazenda!</p>
          </div>
        )}

        {/* Lista de fazendas */}
        {!loading && fazendas.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-neutral-500 uppercase">
              {fazendas.length} Fazenda{fazendas.length !== 1 ? "s" : ""}
            </h2>
            {fazendas.map((fazenda) => (
              <Link
                key={fazenda.id}
                href={`/agrotec/fazenda/${fazenda.id}`}
                className="card hover:shadow-lg hover:bg-neutral-50 dark:hover:bg-neutral-900 transition cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="text-2xl">
                    {EMOJI_TIPO[fazenda.tipo_principal as keyof typeof EMOJI_TIPO] || "🌾"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                      {fazenda.nome}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Responsável: {fazenda.nome_responsavel}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                        {fazenda.tipo_principal}
                      </span>
                      <span className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                        {fazenda.plano}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Info */}
        <div className="card bg-blue-50 dark:bg-blue-950 border-l-4 border-blue-500 p-4 mt-6">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            <strong>💡 Dica:</strong> AgroTec permite gerenciar múltiplas fazendas com diferentes
            atividades. Crie uma para cada propriedade!
          </p>
        </div>
      </div>
    </main>
  );
}
