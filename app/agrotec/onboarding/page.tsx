"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const TIPOS_ATIVIDADE = [
  { id: "agricultura", nome: "Agricultura", icone: "🌾", descricao: "Grãos, Frutas, Hortaliças" },
  { id: "pecuaria", nome: "Pecuária", icone: "🐄", descricao: "Gado, Ovelhas, Cabras" },
  { id: "piscicultura", nome: "Piscicultura", icone: "🐟", descricao: "Peixes, Camarão" },
  { id: "apicultura", nome: "Apicultura", icone: "🐝", descricao: "Abelhas, Mel" },
  { id: "silvicultura", nome: "Silvicultura", icone: "🌳", descricao: "Madeira, Reflorestamento" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [dados, setDados] = useState({
    nome_fazenda: "",
    responsavel: "",
    email: "",
    tipo_principal: "",
  });

  const handleCriarFazenda = async () => {
    if (!dados.nome_fazenda || !dados.responsavel || !dados.email || !dados.tipo_principal) {
      alert("Preencha todos os campos!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/agrotec/fazendas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: dados.nome_fazenda,
          tipo_principal: dados.tipo_principal,
          email_responsavel: dados.email,
          nome_responsavel: dados.responsavel,
        }),
      });

      if (response.ok) {
        const fazenda = await response.json();
        alert(`Fazenda ${fazenda.nome} criada com sucesso!`);
        // Para agora, redirecionar para dashboard da fazenda original
        router.push("/balanco");
      } else {
        alert("Erro ao criar fazenda");
      }
    } catch (error) {
      alert("Erro: " + String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 pt-8">
          <h1 className="text-5xl font-bold text-green-900 mb-2">AgroTec</h1>
          <p className="text-xl text-green-700">Gestão completa para sua atividade agrícola</p>
          <p className="text-sm text-green-600 mt-2">Funciona para qualquer tipo de produção rural</p>
        </div>

        {/* Step 1: Escolher tipo de atividade */}
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800">Qual sua atividade principal?</h2>
              <p className="text-gray-600 mt-2">Começaremos com um template otimizado para seu tipo</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {TIPOS_ATIVIDADE.map((tipo) => (
                <button
                  key={tipo.id}
                  onClick={() => {
                    setDados({ ...dados, tipo_principal: tipo.id });
                    setStep(2);
                  }}
                  className="p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50 hover:shadow-lg transition transform hover:scale-105 text-center"
                >
                  <div className="text-5xl mb-2">{tipo.icone}</div>
                  <div className="font-bold text-gray-900">{tipo.nome}</div>
                  <div className="text-xs text-gray-600 mt-2">{tipo.descricao}</div>
                </button>
              ))}
            </div>

            <div className="text-center text-gray-600 text-sm">
              Não vê sua atividade? Escolha a mais próxima e customize depois!
            </div>
          </div>
        )}

        {/* Step 2: Preencher dados */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800">Dados da sua fazenda</h2>
              <p className="text-gray-600 mt-2">
                Tipo selecionado: <span className="font-bold text-green-600">{TIPOS_ATIVIDADE.find(t => t.id === dados.tipo_principal)?.nome}</span>
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nome da sua fazenda/propriedade
                </label>
                <input
                  type="text"
                  placeholder="ex: Fazenda São José"
                  value={dados.nome_fazenda}
                  onChange={(e) => setDados({ ...dados, nome_fazenda: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Seu nome completo
                </label>
                <input
                  type="text"
                  placeholder="ex: João Silva"
                  value={dados.responsavel}
                  onChange={(e) => setDados({ ...dados, responsavel: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Seu email
                </label>
                <input
                  type="email"
                  placeholder="ex: joao@fazenda.com"
                  value={dados.email}
                  onChange={(e) => setDados({ ...dados, email: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 transition"
                >
                  Voltar
                </button>
                <button
                  onClick={handleCriarFazenda}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
                >
                  {loading ? "Criando..." : "Criar minha fazenda"}
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-gray-600">
              Plano gratuito • 3 usuários • Teste por 30 dias
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
