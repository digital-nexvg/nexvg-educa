import React from 'react'
import { useNavigate } from 'react-router-dom'

export const HomePage: React.FC = () => {
  const navigate = useNavigate()

  const portals = [
    {
      title: 'Portal do Aluno',
      description: 'Acesse suas notas, frequência e atividades',
      path: '/login/alunos',
      color: 'from-blue-500 to-blue-600',
      icon: '👨‍🎓',
    },
    {
      title: 'Portal do Professor',
      description: 'Gerencie suas turmas e notas',
      path: '/login/professor',
      color: 'from-purple-500 to-purple-600',
      icon: '👨‍🏫',
    },
    {
      title: 'Portal do Responsável',
      description: 'Acompanhe o desempenho de seus filhos',
      path: '/login/responsavel',
      color: 'from-green-500 to-green-600',
      icon: '👨‍👩‍👧',
    },
    {
      title: 'Administração Escolar',
      description: 'Administre sua instituição',
      path: '/login/admin',
      color: 'from-red-500 to-red-600',
      icon: '⚙️',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/30 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
                NEXVG
              </div>
              <div className="text-xl text-gray-300 font-light">Educa</div>
            </div>
            <div className="text-sm text-gray-400">
              Plataforma de Gestão Escolar
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-20">
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6">
              Bem-vindo ao NEXVG Educação
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Escolha seu perfil para acessar o portal
            </p>
          </div>

          {/* Portal Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {portals.map((portal) => (
              <button
                key={portal.path}
                onClick={() => navigate(portal.path)}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br p-0.5 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              >
                {/* Gradient Border */}
                <div className={`absolute inset-0 bg-gradient-to-br ${portal.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                {/* Card Content */}
                <div className="relative bg-slate-800 rounded-2xl p-8 h-full flex flex-col justify-between">
                  <div>
                    <div className="text-5xl mb-4">{portal.icon}</div>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {portal.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {portal.description}
                    </p>
                  </div>

                  {/* Button */}
                  <div className="mt-6 pt-6 border-t border-gray-700">
                    <div className={`bg-gradient-to-r ${portal.color} bg-clip-text text-transparent font-semibold flex items-center group-hover:translate-x-1 transition-transform`}>
                      Acessar Portal →
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Features Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 mt-20 pt-20 border-t border-gray-700">
            <div className="text-center">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Seguro
              </h3>
              <p className="text-gray-400">
                Seus dados são protegidos com criptografia de nível empresarial
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Rápido
              </h3>
              <p className="text-gray-400">
                Acesso instantâneo a todas as informações acadêmicas
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Responsivo
              </h3>
              <p className="text-gray-400">
                Funciona perfeitamente em qualquer dispositivo
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-700 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-400 text-sm">
          <p>© 2024 NEXVG Educação. Plataforma de Gestão Escolar. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  )
}
