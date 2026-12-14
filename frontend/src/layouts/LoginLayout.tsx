import React from 'react'

interface LoginLayoutProps {
  children: React.ReactNode
  backgroundImage: string
  title: string
}

export const LoginLayout: React.FC<LoginLayoutProps> = ({ children, backgroundImage, title }) => (
  <main className="login-page">
    <div className="login-visual" aria-hidden="true">
      <div className="login-visual-image" style={{ backgroundImage: `url('${backgroundImage}')` }} />
      <div className="login-visual-overlay" />
    </div>
    <section className="login-panel">
      <div className="login-panel-inner">
        <div className="login-brand" aria-label="NEXVG Educa">
          <span className="login-brand-mark" aria-hidden="true">N<span>.</span></span>
          <span className="login-brand-name">NEXVG <strong>Educa</strong></span>
        </div>

        <div className="login-content">
          <p className="login-eyebrow"><span /> {title}</p>
          <h1>Bem-vindo<span>.</span></h1>
          <p className="login-description">Entre com seus dados para acessar seu portal.</p>
          {children}
        </div>

        <p className="login-footer">© NEXVG Educação. Todos os direitos reservados.</p>
      </div>
    </section>
  </main>
)
