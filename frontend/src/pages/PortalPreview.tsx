import { useEffect, useState } from 'react'
import { PreviewSwitcher } from './PreviewSwitcher'
import { SchoolStaffManagement } from './SchoolStaffManagement'
import { SchoolStudentManagement } from './SchoolStudentManagement'
import { TeacherClasses } from './TeacherClasses'
import './NexAdminPreview.css'
import './PortalPreview.css'

type Profile = 'admin' | 'professor' | 'alunos' | 'responsavel'

interface Section {
  id: string
  title: string
  description: string
  columns: string[]
  action?: string
}

interface PortalConfig {
  label: string
  greeting: string
  description: string
  metrics: string[]
  sections: Section[]
}

const portals: Record<Profile, PortalConfig> = {
  admin: {
    label: 'Administração escolar',
    greeting: 'Gestão escolar',
    description: 'Um espaço para organizar o dia a dia da sua instituição.',
    metrics: ['Alunos', 'Professores e funcionários', 'Turmas'],
    sections: [
      { id: 'alunos', title: 'Alunos e responsáveis', description: 'Cadastro e acompanhamento de alunos e seus responsáveis.', columns: ['Nome', 'Vínculo', 'Situação'], action: 'Novo cadastro' },
      { id: 'equipe', title: 'Professores e funcionários', description: 'Organize os usuários que fazem parte da equipe escolar.', columns: ['Nome', 'Perfil', 'Situação'], action: 'Novo cadastro' },
      { id: 'turmas', title: 'Turmas e disciplinas', description: 'Organize as turmas e disciplinas da instituição.', columns: ['Turma ou disciplina', 'Ano letivo', 'Situação'], action: 'Adicionar' },
      { id: 'matriculas', title: 'Matrículas', description: 'Acompanhe matrículas e rematrículas.', columns: ['Aluno', 'Turma', 'Situação'], action: 'Nova matrícula' },
      { id: 'ano-letivo', title: 'Ano letivo', description: 'Organize os períodos letivos da escola.', columns: ['Ano letivo', 'Período', 'Situação'], action: 'Adicionar ano' },
      { id: 'comunicados', title: 'Comunicados', description: 'Prepare os comunicados da instituição.', columns: ['Título', 'Público', 'Data'], action: 'Novo comunicado' },
      { id: 'calendario', title: 'Calendário escolar', description: 'Acompanhe os eventos e datas importantes.', columns: ['Evento', 'Data', 'Público'], action: 'Novo evento' },
      { id: 'configuracoes', title: 'Configurações da escola', description: 'Consulte as configurações e a identidade visual da instituição.', columns: ['Configuração', 'Descrição', 'Situação'] },
      { id: 'site', title: 'Site institucional', description: 'Organize a apresentação institucional da escola.', columns: ['Conteúdo', 'Descrição', 'Situação'] },
    ],
  },
  professor: {
    label: 'Portal do professor',
    greeting: 'Área do professor',
    description: 'Acompanhe suas turmas e atividades pedagógicas.',
    metrics: ['Turmas atribuídas', 'Disciplinas', 'Atividades'],
    sections: [
      { id: 'turmas', title: 'Minhas turmas', description: 'Consulte as turmas e alunos atribuídos a você.', columns: ['Turma', 'Disciplina', 'Ano letivo'] },
      { id: 'disciplinas', title: 'Minhas disciplinas', description: 'Visualize suas disciplinas e turmas relacionadas.', columns: ['Disciplina', 'Turma', 'Ano letivo'] },
      { id: 'frequencia', title: 'Frequência', description: 'Acompanhe e registre a frequência das turmas atribuídas.', columns: ['Turma', 'Data', 'Situação'], action: 'Registrar frequência' },
      { id: 'atividades', title: 'Atividades', description: 'Organize atividades e seus prazos.', columns: ['Atividade', 'Turma', 'Prazo'], action: 'Nova atividade' },
      { id: 'notas', title: 'Notas', description: 'Acompanhe e registre notas das turmas atribuídas.', columns: ['Turma', 'Avaliação', 'Período'], action: 'Registrar notas' },
      { id: 'desempenho', title: 'Desempenho', description: 'Acompanhe o desempenho acadêmico nas turmas autorizadas.', columns: ['Turma', 'Disciplina', 'Período'] },
    ],
  },
  alunos: {
    label: 'Portal do aluno',
    greeting: 'Área do aluno',
    description: 'Sua rotina escolar organizada em um só lugar.',
    metrics: ['Notas', 'Frequência', 'Atividades'],
    sections: [
      { id: 'notas', title: 'Minhas notas', description: 'Consulte suas notas por disciplina e período.', columns: ['Disciplina', 'Período', 'Nota'] },
      { id: 'frequencia', title: 'Minha frequência', description: 'Acompanhe sua frequência escolar.', columns: ['Disciplina', 'Período', 'Frequência'] },
      { id: 'atividades', title: 'Atividades', description: 'Veja suas atividades e prazos de entrega.', columns: ['Atividade', 'Disciplina', 'Prazo'] },
      { id: 'comunicados', title: 'Comunicados', description: 'Acompanhe os comunicados destinados a você.', columns: ['Comunicado', 'Origem', 'Data'] },
      { id: 'calendario', title: 'Calendário escolar', description: 'Consulte os eventos e datas importantes.', columns: ['Evento', 'Data', 'Detalhes'] },
    ],
  },
  responsavel: {
    label: 'Portal do responsável',
    greeting: 'Área do responsável',
    description: 'Acompanhe a rotina escolar dos alunos vinculados.',
    metrics: ['Alunos vinculados', 'Atividades', 'Comunicados'],
    sections: [
      { id: 'alunos', title: 'Alunos vinculados', description: 'Consulte os alunos com vínculo autorizado.', columns: ['Aluno', 'Turma', 'Ano letivo'] },
      { id: 'notas', title: 'Notas', description: 'Consulte as notas do aluno selecionado.', columns: ['Disciplina', 'Período', 'Nota'] },
      { id: 'frequencia', title: 'Frequência', description: 'Acompanhe a frequência do aluno selecionado.', columns: ['Disciplina', 'Período', 'Frequência'] },
      { id: 'atividades', title: 'Atividades', description: 'Veja atividades e prazos do aluno selecionado.', columns: ['Atividade', 'Disciplina', 'Prazo'] },
      { id: 'comunicados', title: 'Comunicados', description: 'Acompanhe os comunicados destinados a você.', columns: ['Comunicado', 'Origem', 'Data'] },
      { id: 'calendario', title: 'Calendário escolar', description: 'Consulte eventos e datas importantes.', columns: ['Evento', 'Data', 'Detalhes'] },
    ],
  },
}

type PortalProps =
  | { profile: Profile; schoolName?: never; onLogout?: never; busy?: never; error?: never }
  | { profile: 'admin' | 'professor'; schoolName: string; onLogout: () => void; busy: boolean; error: string }

type SchoolMetrics =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'loaded'; students: number; teachers: number; classes: number }

function SchoolDashboardMetrics() {
  const [metrics, setMetrics] = useState<SchoolMetrics>({ kind: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/school/dashboard', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Não foi possível carregar os indicadores.')
        const data: unknown = await response.json()
        if (typeof data !== 'object' || data === null || !('students' in data) || !('teachers' in data) || !('classes' in data) ||
            typeof data.students !== 'number' || !Number.isSafeInteger(data.students) || data.students < 0 ||
            typeof data.teachers !== 'number' || !Number.isSafeInteger(data.teachers) || data.teachers < 0 ||
            typeof data.classes !== 'number' || !Number.isSafeInteger(data.classes) || data.classes < 0) {
          throw new Error('Resposta inválida ao carregar indicadores.')
        }
        setMetrics({ kind: 'loaded', students: data.students, teachers: data.teachers, classes: data.classes })
      })
      .catch(() => { if (!controller.signal.aborted) setMetrics({ kind: 'error' }) })
    return () => controller.abort()
  }, [])

  const values = metrics.kind === 'loaded' ? [metrics.students, metrics.teachers, metrics.classes] : [null, null, null]
  return (
    <>
      {metrics.kind === 'error' && <p role="alert">Não foi possível carregar os indicadores. Recarregue a página.</p>}
      <section className="admin-metrics" aria-label="Indicadores do painel">
        {['Alunos', 'Professores', 'Turmas'].map((label, index) => (
          <article className="admin-card admin-metric" key={label}>
            <div className="admin-metric-top">
              <span>{label}</span>
              <span className={`admin-metric-icon${index === 1 ? ' admin-metric-icon--green' : index === 2 ? ' admin-metric-icon--purple' : ''}`} aria-hidden="true">▦</span>
            </div>
            <strong>{values[index] ?? '—'}</strong>
            <p>{metrics.kind === 'loading' ? 'Carregando...' : metrics.kind === 'error' ? 'Não disponível' : 'Cadastrados na escola'}</p>
          </article>
        ))}
      </section>
    </>
  )
}

export function PortalPreview({ profile, schoolName, onLogout, busy, error }: PortalProps) {
  const config = portals[profile]
  const authenticated = schoolName !== undefined
  const [activeSection, setActiveSection] = useState('visao-geral')
  const selected = config.sections.find((section) => section.id === activeSection)

  return (
    <div className="admin-preview portal-preview">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true">N.</span>
          <span>NEXVG <strong>Educa</strong></span>
        </div>
        <p className="admin-sidebar-label">NAVEGAÇÃO</p>
        <nav className="admin-nav" aria-label="Seções do painel">
          <button type="button" className={`admin-nav-link${!selected ? ' admin-nav-link--active' : ''}`} aria-current={!selected ? 'page' : undefined} onClick={() => setActiveSection('visao-geral')}>
            <span aria-hidden="true">◫</span> Visão geral
          </button>
          {config.sections.map((section) => (
            <button type="button" key={section.id} className={`admin-nav-link${activeSection === section.id ? ' admin-nav-link--active' : ''}`} aria-current={activeSection === section.id ? 'page' : undefined} onClick={() => setActiveSection(section.id)}>
              <span aria-hidden="true">▦</span> {section.title}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-avatar" aria-hidden="true">N</span>
          <div><strong>{config.label}</strong><small>{authenticated ? schoolName : 'Pré-visualização'}</small></div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-mobile-brand">NEXVG <span>Educa</span></div>
          <span className="admin-header-label">{config.label}</span>
          {authenticated
            ? <button type="button" className="admin-secondary-button" onClick={onLogout} disabled={busy}>Sair</button>
            : <PreviewSwitcher current={profile} />}
        </header>

        <div className="admin-content">
          <div className="admin-notice" role="status">
            <span aria-hidden="true">ⓘ</span>
            {authenticated
              ? <p><strong>Ambiente de testes.</strong> Algumas seções e indicadores ainda não estão integrados.</p>
              : <p><strong>Pré-visualização pública.</strong> Sem autenticação, dados reais ou operações disponíveis.</p>}
          </div>
          {error && <p role="alert">{error}</p>}

          <label className="portal-mobile-nav">
            <span>Seção do painel</span>
            <select value={activeSection} onChange={(event) => setActiveSection(event.target.value)}>
              <option value="visao-geral">Visão geral</option>
              {config.sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}
            </select>
          </label>

          {profile === 'responsavel' && (
            <label className="portal-student-select">
              <span>Aluno selecionado</span>
              <select disabled defaultValue=""><option value="">Disponível após integração</option></select>
            </label>
          )}

          <section className="admin-welcome">
            <div>
              <p className="admin-eyebrow">{config.label.toUpperCase()}</p>
              <h1>{selected ? selected.title : config.greeting}<span>.</span></h1>
              <p>{selected ? selected.description : config.description}</p>
              {authenticated && <p>Instituição: {schoolName}</p>}
            </div>
            {selected?.action && !(authenticated && profile === 'admin' && (selected.id === 'turmas' || selected.id === 'equipe' || selected.id === 'alunos')) && <button type="button" className="admin-primary-button" disabled>{selected.action}</button>}
          </section>

          {!selected ? (
            <>
              {authenticated && profile === 'admin' ? <SchoolDashboardMetrics /> : <section className="admin-metrics" aria-label="Indicadores do painel">
                {config.metrics.map((metric, index) => (
                  <article className="admin-card admin-metric" key={metric}>
                    <div className="admin-metric-top">
                      <span>{metric}</span>
                      <span className={`admin-metric-icon${index === 1 ? ' admin-metric-icon--green' : index === 2 ? ' admin-metric-icon--purple' : ''}`} aria-hidden="true">▦</span>
                    </div>
                    <strong>—</strong><p>Disponível após integração</p>
                  </article>
                ))}
              </section>}
              <section className="admin-card portal-shortcuts">
                <div className="admin-section-heading"><div><p className="admin-eyebrow">ACESSE RAPIDAMENTE</p><h2>Seu painel</h2></div></div>
                <div className="portal-shortcut-grid">
                  {config.sections.map((section) => (
                    <button type="button" key={section.id} className="portal-shortcut" onClick={() => setActiveSection(section.id)}>
                      <span className="portal-shortcut-icon" aria-hidden="true">▦</span>
                      <span><strong>{section.title}</strong><small>{section.description}</small></span>
                      <span className="portal-shortcut-arrow" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : authenticated && profile === 'admin' && selected.id === 'alunos' ? (
            <SchoolStudentManagement />
          ) : authenticated && profile === 'admin' && (selected.id === 'turmas' || selected.id === 'equipe') ? (
            <SchoolStaffManagement key={selected.id} section={selected.id} />
          ) : authenticated && profile === 'professor' && selected.id === 'turmas' ? (
            <TeacherClasses />
          ) : (
            <section className="admin-card portal-table-card" aria-label={selected.title}>
              <div className="admin-section-heading"><div><p className="admin-eyebrow">VISUALIZAÇÃO DA SEÇÃO</p><h2>{selected.title}</h2></div><span className="admin-section-caption">{authenticated ? 'Em desenvolvimento' : 'Pré-visualização'}</span></div>
              <div className="portal-table-scroll">
                <table className="portal-table">
                  <thead><tr>{selected.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
                  <tbody><tr><td colSpan={selected.columns.length}><div className="admin-empty"><div className="admin-empty-icon" aria-hidden="true">▦</div><h3>Informações ainda indisponíveis</h3><p>Esta seção será conectada ao sistema em uma próxima etapa.</p></div></td></tr></tbody>
                </table>
              </div>
            </section>
          )}
          <footer className="admin-footer">© NEXVG Educação <span>•</span> {authenticated ? 'Administração escolar' : 'Pré-visualização'}</footer>
        </div>
      </main>
    </div>
  )
}
