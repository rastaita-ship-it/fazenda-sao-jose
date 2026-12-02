"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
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

interface Setor {
  id: number;
  fazenda_id: number;
  nome: string;
  tipo: string;
  descricao: string;
  cor: string;
  ativo: boolean;
  data_criacao: string;
}

const EMOJI_TIPO = {
  agricultura: "🌾",
  pecuaria: "🐄",
  piscicultura: "🐟",
  apicultura: "🐝",
  silvicultura: "🌳",
} as const;

export default function FazendaDashboard() {
  const params = useParams();
  const fazendaId = params.id as string;

  const [fazenda, setFazenda] = useState<Fazenda | null>(null);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [novoSetorNome, setNovoSetorNome] = useState("");
  const [criandoSetor, setCriandoSetor] = useState(false);

  useEffect(() => {
    carregarDados();
  }, [fazendaId]);

  async function carregarDados() {
    try {
      setLoading(true);
      // Mock data - em produção buscaria da API
      const mockFazenda: Fazenda = {
        id: parseInt(fazendaId),
        nome: "Fazenda São José",
        tipo_principal: "agricultura",
        plano: "basic",
        status: "ativo",
        nome_responsavel: "João Silva",
        email_responsavel: "joao@fazenda.com",
        data_cadastro: "2026-11-01",
      };
      setFazenda(mockFazenda);

      // Carregar setores
      const response = await fetch(`/api/agrotec/setores?fazenda_id=${fazendaId}`, {
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setSetores(Array.isArray(data) ? data : []);
      } else if (response.status === 403) {
        setError("Sem autorização para acessar esta fazenda");
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  async function criarSetor() {
    if (!novoSetorNome.trim()) {
      alert("Digite um nome para o setor");
      return;
    }

    setCriandoSetor(true);
    try {
      const response = await fetch("/api/agrotec/setores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fazenda_id: fazendaId,
          nome: novoSetorNome,
          tipo: "custom",
          cor: "#3498db",
        }),
      });

      if (response.ok) {
        setNovoSetorNome("");
        carregarDados();
      } else {
        const err = await response.json();
        alert("Erro: " + (err.error || "Falha ao criar setor"));
      }
    } catch (err) {
      alert("Erro: " + String(err));
    } finally {
      setCriandoSetor(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto min-h-screen max-w-md pb-24">
        <Header titulo="AgroTec" subtitulo="Carregando..." />
        <div className="card m-4 text-center py-8">
          <p className="text-neutral-600">Carregando fazenda...</p>
        </div>
      </main>
    );
  }

  if (!fazenda) {
    return (
      <main className="mx-auto min-h-screen max-w-md pb-24">
        <Header titulo="AgroTec" subtitulo="Erro" />
        <div className="card m-4 bg-red-50 border-l-4 border-red-500">
          <p className="text-red-800">Fazenda não encontrada</p>
          <Link href="/agrotec/dashboard" className="text-red-600 text-sm mt-2 inline-block">
            ← Voltar
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-md pb-24">
      <Header
        titulo={`${EMOJI_TIPO[fazenda.tipo_principal as keyof typeof EMOJI_TIPO] || "🌾"} ${fazenda.nome}`}
        subtitulo={fazenda.tipo_principal}
      />

      <div className="space-y-4 p-4">
        {/* Info da Fazenda */}
        <div className="card space-y-2">
          <div className="flex justify-between">
            <span className="text-xs font-semibold uppercase text-neutral-500">Responsável</span>
            <span className="font-medium">{fazenda.nome_responsavel}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs font-semibold uppercase text-neutral-500">Email</span>
            <span className="text-sm text-neutral-600">{fazenda.email_responsavel}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs font-semibold uppercase text-neutral-500">Plano</span>
            <span className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold">
              {fazenda.plano}
            </span>
          </div>
        </div>

        {/* Erro */}
        {error && (
          <div className="card bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Setores */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-4">
            <h3 className="text-sm font-bold uppercase text-neutral-500">
              Setores ({setores.length})
            </h3>
            <button
              onClick={() => {
                const nome = prompt("Nome do novo setor:");
                if (nome) {
                  setNovoSetorNome(nome);
                  setTimeout(() => criarSetor(), 0);
                }
              }}
              className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-semibold hover:bg-blue-200"
            >
              + Novo
            </button>
          </div>

          {setores.length === 0 ? (
            <div className="card text-center py-6">
              <p className="text-neutral-600 text-sm">Nenhum setor criado</p>
              <p className="text-xs text-neutral-500 mt-1">Clique em "+ Novo" para começar</p>
            </div>
          ) : (
            <div className="space-y-2">
              {setores.map((setor) => (
                <div
                  key={setor.id}
                  className="card p-4 border-l-4"
                  style={{ borderLeftColor: setor.cor }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: setor.cor }}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{setor.nome}</h4>
                      {setor.descricao && (
                        <p className="text-xs text-neutral-600 mt-1">{setor.descricao}</p>
                      )}
                      <p className="text-xs text-neutral-500 mt-2">
                        Tipo: <span className="font-medium">{setor.tipo}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="card text-center py-4 bg-blue-50 dark:bg-blue-950">
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{setores.length}</div>
            <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">Setores Ativos</div>
          </div>
          <div className="card text-center py-4 bg-green-50 dark:bg-green-950">
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">0</div>
            <div className="text-xs text-green-600 dark:text-green-400 mt-1">Áreas</div>
          </div>
        </div>

        {/* Footer */}
        <Link
          href="/agrotec/dashboard"
          className="text-center text-blue-600 hover:text-blue-700 text-sm font-semibold py-2"
        >
          ← Voltar ao Dashboard
        </Link>
      </div>
    </main>
  );
}
