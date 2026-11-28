"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/layout/Header";
import { TransacaoComSetor, Setor, Talhao } from "@/lib/types";
import { useToast } from "@/components/ui/ToastContext";

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const STATUS_STYLES: Record<string, string> = {
  pago: "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  pendente: "bg-warning/10 text-warning",
  previsto: "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
};

function FluxoCaixaConteudo() {
  const toast = useToast();
  const searchParams = useSearchParams();
  const setorIdFiltro = searchParams.get("setor_id");
  const [transacoes, setTransacoes] = useState<TransacaoComSetor[]>([]);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [dataInicio, setDataInicio] = useState(() => {
    const hoje = new Date();
    const umAnoAtras = new Date(hoje.getFullYear() - 1, hoje.getMonth(), hoje.getDate());
    return umAnoAtras.toISOString().split("T")[0];
  });
  const [dataFim, setDataFim] = useState(() => new Date().toISOString().split("T")[0]);

  const [editSetorId, setEditSetorId] = useState<number | "">("");
  const [talhoesDoSetor, setTalhoesDoSetor] = useState<Talhao[]>([]);
  const [editTalhaoId, setEditTalhaoId] = useState<number | "">("");
  const [editDescricao, setEditDescricao] = useState("");
  const [editValor, setEditValor] = useState("");
  const [editData, setEditData] = useState("");
  const [editStatus, setEditStatus] = useState("pago");
  const [editRecibo, setEditRecibo] = useState<string | null>(null);
  const [enviandoRecibo, setEnviandoRecibo] = useState(false);
  const [editErro, setEditErro] = useState("");

  const pendentesCategorizacao = useMemo(
    () => transacoes.filter((t) => t.setor_nome === "Geral/Administrativo").length,
    [transacoes]
  );

  const setorFiltro = setorIdFiltro ? setores.find((s) => s.id === Number(setorIdFiltro)) : undefined;
  const resumoFiltro = useMemo(
    () => ({
      receitas: transacoes.filter((t) => t.tipo === "receita").reduce((soma, t) => soma + t.valor, 0),
      despesas: transacoes.filter((t) => t.tipo === "despesa").reduce((soma, t) => soma + t.valor, 0),
    }),
    [transacoes]
  );

  function carregar() {
    setCarregando(true);
    const params = new URLSearchParams();
    if (setorIdFiltro) params.append("setor_id", setorIdFiltro);
    if (dataInicio) params.append("from", dataInicio);
    if (dataFim) params.append("to", dataFim);
    const url = `/api/transactions?${params.toString()}`;
    fetch(url)
      .then((r) => r.json())
      .then(setTransacoes)
      .finally(() => setCarregando(false));
  }

  useEffect(() => {
    fetch("/api/sectors").then((r) => r.json()).then(setSetores);
  }, []);

  useEffect(() => {
    carregar();
  }, [setorIdFiltro, dataInicio, dataFim]);

  useEffect(() => {
    if (!editSetorId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- precisa limpar a lista ao trocar/zerar o setor
      setTalhoesDoSetor([]);
      return;
    }
    let cancelado = false;
    fetch(`/api/talhoes?setor_id=${editSetorId}`)
      .then((r) => r.json())
      .then((dados) => {
        if (!cancelado) setTalhoesDoSetor(dados);
      });
    return () => {
      cancelado = true;
    };
  }, [editSetorId]);

  async function excluir(id: number, descricao: string) {
    const confirmar = window.confirm(
      `Excluir o lancamento "${descricao}"? Essa acao nao pode ser desfeita.`
    );
    if (!confirmar) return;

    setExcluindoId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.erro("Nao foi possivel excluir o lancamento. Tente novamente.");
        return;
      }
      setTransacoes((atual) => atual.filter((t) => t.id !== id));
    } catch {
      toast.erro("Nao foi possivel excluir o lancamento. Verifique sua conexao.");
    } finally {
      setExcluindoId(null);
    }
  }

  function abrirEdicao(t: TransacaoComSetor) {
    setEditandoId(t.id);
    setEditSetorId(t.setor_id);
    setEditTalhaoId(t.talhao_id ?? "");
    setEditDescricao(t.descricao);
    setEditValor(String(t.valor));
    setEditData(t.data);
    setEditStatus(t.status);
    setEditRecibo(t.recibo_url);
    setEditErro("");
  }

  async function enviarRecibo(arquivo: File) {
    if (!editandoId) return;
    setEnviandoRecibo(true);
    const formData = new FormData();
    formData.append("arquivo", arquivo);
    formData.append("transacao_id", String(editandoId));
    try {
      const res = await fetch("/api/transactions/upload", { method: "POST", body: formData });
      if (res.ok) {
        const dados = await res.json();
        setEditRecibo(dados.url);
        carregar();
      } else {
        const dados = await res.json().catch(() => ({}));
        toast.erro(dados.error ?? "Nao foi possivel enviar o recibo. Tente novamente.");
      }
    } catch {
      toast.erro("Nao foi possivel enviar o recibo. Verifique sua conexao.");
    } finally {
      setEnviandoRecibo(false);
    }
  }

  async function salvarEdicao() {
    if (!editandoId) return;
    setSalvandoEdicao(true);
    setEditErro("");
    try {
      const res = await fetch(`/api/transactions/${editandoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setor_id: editSetorId,
          talhao_id: editTalhaoId || null,
          descricao: editDescricao,
          valor: Number(String(editValor).replace(",", ".")),
          data: editData,
          status: editStatus,
        }),
      });
      if (!res.ok) {
        const dados = await res.json();
        setEditErro(dados.error ?? "Erro ao salvar alteracoes.");
        return;
      }
      setEditandoId(null);
      carregar();
    } finally {
      setSalvandoEdicao(false);
    }
  }

  return (
    <>
      <Header
        titulo="Fluxo de Caixa"
        subtitulo={setorFiltro ? setorFiltro.nome : "Ultimos lancamentos"}
      />
      <div className="space-y-2 p-4">
        <div className="card flex gap-2">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-neutral-500 mb-1">De:</label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-neutral-500 mb-1">Até:</label>
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>
        </div>
        {setorFiltro && (
          <div className="card" style={{ borderColor: setorFiltro.cor }}>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: setorFiltro.cor }} />
                <span className="text-sm font-semibold">{setorFiltro.nome}</span>
              </div>
              <Link href="/fluxo-caixa" className="text-xs text-neutral-400">
                limpar filtro ✕
              </Link>
            </div>
            <div className="flex gap-4 text-sm">
              <span className="text-brand-600 dark:text-brand-400">
                + {formatarMoeda(resumoFiltro.receitas)}
              </span>
              <span className="text-danger">- {formatarMoeda(resumoFiltro.despesas)}</span>
              <span className="font-semibold">
                = {formatarMoeda(resumoFiltro.receitas - resumoFiltro.despesas)}
              </span>
            </div>
          </div>
        )}
        {!carregando && pendentesCategorizacao > 0 && (
          <Link
            href="/categorizar"
            className="card block border-warning bg-warning/5 text-sm font-medium text-warning"
          >
            {pendentesCategorizacao} lançamento{pendentesCategorizacao > 1 ? "s" : ""} sem setor definido — categorizar →
          </Link>
        )}
        {carregando && (
          <div className="card text-center text-sm text-neutral-400">Carregando...</div>
        )}
        {!carregando && transacoes.length === 0 && (
          <div className="card text-center text-sm text-neutral-400">
            Nenhum lancamento ainda. Use os botoes de Receita/Despesa no Resumo.
          </div>
        )}
        {transacoes.map((t) => (
          <div key={t.id} className="card flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: t.setor_cor }}
                />
                <p className="truncate text-sm font-medium">{t.descricao}</p>
              </div>
              <p className="text-xs text-neutral-500">
                {t.setor_nome} - {new Date(t.data).toLocaleDateString("pt-BR")}
              </p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p
                className={`text-sm font-semibold ${
                  t.tipo === "receita" ? "text-brand-600 dark:text-brand-400" : "text-danger"
                }`}
              >
                {t.tipo === "receita" ? "+" : "-"}
                {formatarMoeda(t.valor)}
              </p>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[t.status]}`}
              >
                {t.status}
              </span>
            </div>
            <button
              onClick={() => abrirEdicao(t)}
              aria-label="Editar lancamento"
              className="flex-shrink-0 rounded-xl p-2.5 text-neutral-400 active:bg-brand-500/10 active:text-brand-600"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button
              onClick={() => excluir(t.id, t.descricao)}
              disabled={excluindoId === t.id}
              aria-label="Excluir lancamento"
              className="flex-shrink-0 rounded-xl p-2.5 text-neutral-400 active:bg-danger/10 active:text-danger disabled:opacity-40"
            >
              {excluindoId === t.id ? (
                "..."
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18"></path>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              )}
            </button>
          </div>
        ))}
      </div>

      {editandoId && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 sm:items-center sm:justify-center">
          <div className="w-full rounded-t-3xl bg-white p-5 dark:bg-neutral-900 sm:max-w-md sm:rounded-3xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Editar lancamento</h2>
              <button
                onClick={() => setEditandoId(null)}
                className="text-2xl leading-none text-neutral-400"
                aria-label="Fechar"
              >
                x
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-500">
                  Setor
                </label>
                <select
                  className="input-field"
                  value={editSetorId}
                  onChange={(e) => {
                    setEditSetorId(Number(e.target.value));
                    setEditTalhaoId("");
                  }}
                >
                  {setores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome}
                    </option>
                  ))}
                </select>
              </div>

              {talhoesDoSetor.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-500">
                    Talhão (opcional)
                  </label>
                  <select
                    className="input-field"
                    value={editTalhaoId}
                    onChange={(e) => setEditTalhaoId(e.target.value ? Number(e.target.value) : "")}
                  >
                    <option value="">Setor inteiro</option>
                    {talhoesDoSetor.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nome}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-500">
                  Descricao
                </label>
                <input
                  className="input-field"
                  value={editDescricao}
                  onChange={(e) => setEditDescricao(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-500">
                    Valor (R$)
                  </label>
                  <input
                    className="input-field"
                    inputMode="decimal"
                    value={editValor}
                    onChange={(e) => setEditValor(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-500">
                    Data
                  </label>
                  <input
                    type="date"
                    className="input-field"
                    value={editData}
                    onChange={(e) => setEditData(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-500">
                  Status
                </label>
                <div className="flex gap-2">
                  {[
                    { v: "pago", l: "Pago" },
                    { v: "pendente", l: "Pendente" },
                    { v: "previsto", l: "Previsto" },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      onClick={() => setEditStatus(opt.v)}
                      className={`flex-1 rounded-xl border py-2 text-sm font-medium transition ${
                        editStatus === opt.v
                          ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                          : "border-neutral-300 text-neutral-500 dark:border-neutral-700"
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-700">
                <label className="mb-1 block text-xs font-medium text-neutral-500">
                  Foto do recibo / nota fiscal
                </label>
                {editRecibo && (
                  <a href={editRecibo} target="_blank" rel="noreferrer" className="mb-2 block">
                    <img src={editRecibo} alt="Recibo" className="h-24 w-24 rounded-xl object-cover" />
                  </a>
                )}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  capture="environment"
                  disabled={enviandoRecibo}
                  onChange={(e) => {
                    const arquivo = e.target.files?.[0];
                    if (arquivo) enviarRecibo(arquivo);
                  }}
                  className="block w-full text-xs text-neutral-500"
                />
                {enviandoRecibo && <p className="mt-1 text-xs text-neutral-400">Enviando...</p>}
              </div>

              {editErro && <p className="text-sm text-danger">{editErro}</p>}

              <button
                className="btn-primary w-full"
                disabled={salvandoEdicao}
                onClick={salvarEdicao}
              >
                {salvandoEdicao ? "Salvando..." : "Salvar alteracoes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function FluxoCaixaPage() {
  return (
    <Suspense fallback={null}>
      <FluxoCaixaConteudo />
    </Suspense>
  );
}
