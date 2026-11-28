import Link from "next/link";

export default function AgroTecLanding() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50">
      {/* Navigation */}
      <nav className="border-b border-green-200 bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-green-700">🌾 AgroTec</div>
          <Link
            href="/agrotec/onboarding"
            className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
          >
            Começar Gratuitamente
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
          Gestão Completa para Sua Atividade Agrícola
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          AgroTec funciona para <strong>qualquer tipo de produção rural</strong>: Agricultura, Pecuária, Piscicultura, Apicultura, Silvicultura e muito mais. Um app, infinitas possibilidades.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/agrotec/onboarding"
            className="px-8 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 transition"
          >
            Começar Agora
          </Link>
          <button className="px-8 py-4 border-2 border-green-600 text-green-600 rounded-lg font-bold text-lg hover:bg-green-50 transition">
            Assistir Demo
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-20 border-y border-gray-200">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16">Funcionalidades Universais</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: "📊", titulo: "Dashboard", desc: "Visão em tempo real da sua fazenda" },
              { icon: "💰", titulo: "Fluxo de Caixa", desc: "Controle total de receitas e despesas" },
              { icon: "📈", titulo: "Balanço Geral", desc: "Análise financeira por setor" },
              { icon: "⏰", titulo: "Ponto Eletrônico", desc: "Registre entrada e saída" },
              { icon: "🛠️", titulo: "Manejos/Atividades", desc: "Planeje e acompanhe tarefas" },
              { icon: "🌦️", titulo: "Clima", desc: "Previsão atualizada a cada hora" },
              { icon: "📦", titulo: "Estoque", desc: "Rastreie seus produtos" },
              { icon: "🔒", titulo: "Seguro", desc: "Dados 100% protegidos" },
            ].map((feature, i) => (
              <div key={i} className="p-6 bg-gray-50 rounded-lg hover:shadow-lg transition">
                <div className="text-4xl mb-3">{feature.icon}</div>
                <h3 className="font-bold text-lg mb-2">{feature.titulo}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tipos de Atividade */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16">Feito para Qualquer Produtor</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { emoji: "🌾", nome: "Agricultura" },
              { emoji: "🐄", nome: "Pecuária" },
              { emoji: "🐟", nome: "Piscicultura" },
              { emoji: "🐝", nome: "Apicultura" },
              { emoji: "🌳", nome: "Silvicultura" },
              { emoji: "🍇", nome: "Vinicultura" },
              { emoji: "🌺", nome: "Floricultura" },
              { emoji: "🥬", nome: "Horticultura" },
              { emoji: "🧪", nome: "Algas/Spirulina" },
              { emoji: "🤝", nome: "Cooperativas" },
            ].map((tipo, i) => (
              <div key={i} className="p-4 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg text-center hover:shadow-lg transition">
                <div className="text-4xl mb-2">{tipo.emoji}</div>
                <div className="font-semibold text-sm text-gray-800">{tipo.nome}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16">Planos Simples e Justos</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                nome: "Teste Gratuito",
                preco: "R$ 0",
                periodo: "30 dias",
                features: ["1 fazenda", "3 usuários", "Sem cartão de crédito"],
              },
              {
                nome: "Basic",
                preco: "R$ 99",
                periodo: "/mês",
                features: ["1 fazenda", "Usuários ilimitados", "Histórico completo", "Relatórios"],
                destaque: true,
              },
              {
                nome: "Enterprise",
                preco: "R$ 299",
                periodo: "/mês",
                features: ["Múltiplas fazendas", "Relatórios avançados", "API access", "Suporte prioritário"],
              },
            ].map((plano, i) => (
              <div
                key={i}
                className={`rounded-lg p-8 ${
                  plano.destaque
                    ? "bg-white text-gray-900 shadow-2xl scale-105"
                    : "bg-white/10 border border-white/30"
                }`}
              >
                <h3 className={`text-2xl font-bold ${plano.destaque ? "text-green-600" : ""}`}>
                  {plano.nome}
                </h3>
                <div className={`text-4xl font-bold my-2 ${plano.destaque ? "text-green-600" : ""}`}>
                  {plano.preco}
                </div>
                <div className="text-sm mb-6 opacity-75">{plano.periodo}</div>
                <ul className="space-y-3 mb-8">
                  {plano.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2">
                      <span className="text-xl">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-3 rounded-lg font-bold ${
                    plano.destaque
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-white/20 hover:bg-white/30"
                  } transition`}
                >
                  Começar
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 text-center">
        <h2 className="text-4xl font-bold mb-6">Pronto para transformar sua fazenda?</h2>
        <p className="text-xl text-gray-600 mb-8">Comece grátis. Nenhum cartão de crédito necessário.</p>
        <Link
          href="/agrotec/onboarding"
          className="inline-block px-8 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 transition"
        >
          Criar Minha Fazenda Agora
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-300 bg-gray-900 text-gray-300 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>© 2026 AgroTec • Gestão agrícola para o futuro</p>
        </div>
      </footer>
    </div>
  );
}
