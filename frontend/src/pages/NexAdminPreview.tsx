import { useState } from 'react'
import { PreviewSwitcher } from './PreviewSwitcher'
import { SchoolManagement } from './SchoolManagement'
import './NexAdminPreview.css'
import './PortalPreview.css'

export function NexAdminPreview({ authenticated = false, onLogout }: { authenticated?: boolean; onLogout?: () => void } = {}) {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="admin-preview">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true">N.</span>
          <span>NEXVG <strong>Educa</strong></span>
        </div>
        <p className="admin-sidebar-label">PLATAFORMA</p>
        <nav className="admin-nav" aria-label="Navegação da pré-visualização">
          <a className="admin-nav-link admin-nav-link--active" href="#visao-geral">
            <span aria-hidden="true">◫</span> Visão geral
          </a>
          <a className="admin-nav-link" href="#escolas">
            <span aria-hidden="true">▦</span> Escolas
          </a>
          <a className="admin-nav-link" href="#planos">
            <span aria-hidden="true">▤</span> Planos e assinaturas
          </a>
          <a className="admin-nav-link" href="#limites">
            <span aria-hidden="true">◉</span> Limites de utilização
          </a>
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-avatar" aria-hidden="true">N</span>
          <div><strong>NEXVG</strong><small>Administração da plataforma</small></div>
        </div>
      </aside>

      <main className="admin-main" id="visao-geral">
        <header className="admin-header">
          <div className="admin-mobile-brand">NEXVG <span>Educa</span></div>
          <span className="admin-header-label">ADMINISTRAÇÃO NEXVG</span>
          {authenticated ? <button type="button" className="admin-secondary-button" onClick={onLogout}>Sair</button> : <PreviewSwitcher current="adminnex" />}
        </header>

        <div className="admin-content">
          <div className="admin-notice" role="status">
            <span aria-hidden="true">ⓘ</span>
            <p>{authenticated
              ? <><strong>Ambiente de testes.</strong> Não insira dados reais de escolas.</>
              : <><strong>Pré-visualização pública.</strong> Este painel demonstrativo não exige autenticação nem permite cadastrar escolas. Não insira dados reais.</>}</p>
          </div>

          <section className="admin-welcome">
            <div>
              <p className="admin-eyebrow">SEU ESPAÇO DE GESTÃO</p>
              <h1>Olá, NEXVG<span>.</span></h1>
              <p>Uma visão geral das instituições da sua plataforma.</p>
            </div>
            <button type="button" className="admin-primary-button" aria-expanded={showForm} aria-controls={showForm ? 'nova-escola' : undefined} onClick={() => setShowForm((open) => !open)}>
              <span aria-hidden="true">＋</span> {showForm ? 'Fechar cadastro' : 'Nova escola'}
            </button>
          </section>

          {authenticated ? <SchoolManagement showForm={showForm} closeForm={() => setShowForm(false)} /> : showForm && (
            <section id="nova-escola" className="admin-card admin-school-form" aria-labelledby="school-form-title">
              <div>
                <p className="admin-eyebrow">INSTITUIÇÕES</p>
                <h2 id="school-form-title">Nova escola</h2>
                <p className="admin-muted">Visualização inicial dos dados da instituição.</p>
              </div>
              <div className="admin-form-grid">
                <label>Nome da escola<input type="text" placeholder="Nome da instituição" autoComplete="off" /></label>
                <label>Código da escola<input type="text" placeholder="Ex.: colegio-alfa" autoCapitalize="none" spellCheck={false} autoComplete="off" /></label>
                <label>E-mail de contato<input type="email" placeholder="contato@escola.com" autoComplete="off" /></label>
                <label>Login do administrador escolar<input type="text" placeholder="Login de acesso" autoCapitalize="none" spellCheck={false} autoComplete="off" /></label>
                <label>Senha provisória<input type="password" placeholder="Não use uma senha real" autoComplete="new-password" /></label>
              </div>
              <div className="admin-form-footer">
                <p>O cadastro estará disponível após a integração com o backend.</p>
                <button type="button" className="admin-primary-button" disabled>Salvar escola</button>
              </div>
            </section>
          )}

          <section className="admin-metrics" aria-label="Indicadores da plataforma">
            <article className="admin-card admin-metric">
              <div className="admin-metric-top"><span>Escolas cadastradas</span><span className="admin-metric-icon" aria-hidden="true">▦</span></div>
              <strong>—</strong><p>Disponível após integração</p>
            </article>
            <article className="admin-card admin-metric">
              <div className="admin-metric-top"><span>Instituições ativas</span><span className="admin-metric-icon admin-metric-icon--green" aria-hidden="true">↗</span></div>
              <strong>—</strong><p>Disponível após integração</p>
            </article>
            <article className="admin-card admin-metric">
              <div className="admin-metric-top"><span>Usuários da plataforma</span><span className="admin-metric-icon admin-metric-icon--purple" aria-hidden="true">◎</span></div>
              <strong>—</strong><p>Disponível após integração</p>
            </article>
          </section>

          {!authenticated && <section className="admin-card admin-schools" id="escolas">
            <div className="admin-section-heading">
              <div><p className="admin-eyebrow">SUAS INSTITUIÇÕES</p><h2>Escolas</h2></div>
              <span className="admin-section-caption">Visão geral</span>
            </div>
            <div className="admin-empty">
              <div className="admin-empty-icon" aria-hidden="true">▦</div>
              <h3>Suas escolas aparecerão aqui</h3>
              <p>Após a integração, você poderá cadastrar, acompanhar, ativar e suspender instituições neste espaço.</p>
              <button type="button" className="admin-secondary-button" aria-expanded={showForm} aria-controls={showForm ? 'nova-escola' : undefined} onClick={() => { setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                Conhecer cadastro <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>}
          <section className="admin-card admin-future-section" id="planos">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">GESTÃO DA PLATAFORMA</p><h2>Planos e assinaturas</h2></div><span className="admin-section-caption">Pré-visualização</span></div>
            <p>A configuração de planos e o acompanhamento de assinaturas estarão disponíveis após a integração.</p>
          </section>
          <section className="admin-card admin-future-section" id="limites">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">GESTÃO DA PLATAFORMA</p><h2>Limites de utilização</h2></div><span className="admin-section-caption">Pré-visualização</span></div>
            <p>Os limites das instituições estarão disponíveis após a integração.</p>
          </section>
          <footer className="admin-footer">© NEXVG Educação <span>•</span> Administração da plataforma</footer>
        </div>
      </main>
    </div>
  )
}
