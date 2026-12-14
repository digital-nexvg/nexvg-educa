import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import './NexAdminPreview.css'

type Status =
  | { kind: 'loading' }
  | { kind: 'unauthorized' }
  | { kind: 'error' }
  | { kind: 'change' }
  | { kind: 'changed' }
  | { kind: 'allowed'; schoolName: string }

export function ProtectedSchoolAdmin() {
  const [status, setStatus] = useState<Status>({ kind: 'loading' })
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/school/auth/session', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) return setStatus({ kind: 'unauthorized' })
        if (!response.ok) return setStatus({ kind: 'error' })
        const data: unknown = await response.json()
        if (typeof data !== 'object' || data === null || !('authenticated' in data) || data.authenticated !== true ||
            !('changeRequired' in data) || typeof data.changeRequired !== 'boolean') return setStatus({ kind: 'error' })
        if (data.changeRequired) return setStatus({ kind: 'change' })
        if (!('school' in data) || typeof data.school !== 'object' || data.school === null ||
            !('name' in data.school) || typeof data.school.name !== 'string') return setStatus({ kind: 'error' })
        setStatus({ kind: 'allowed', schoolName: data.school.name })
      })
      .catch(() => { if (!controller.signal.aborted) setStatus({ kind: 'error' }) })
    return () => controller.abort()
  }, [])

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (password !== confirmation) {
      setError('As senhas não coincidem.')
      return
    }
    setBusy(true)
    try {
      const response = await fetch('/api/v1/school/auth/change-password', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (response.status === 401) return setStatus({ kind: 'unauthorized' })
      if (response.status === 400) throw new Error('Use uma senha válida e diferente da provisória.')
      if (!response.ok) throw new Error('Não foi possível alterar a senha. Tente novamente.')
      setStatus({ kind: 'changed' })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível alterar a senha.')
    } finally {
      setPassword('')
      setConfirmation('')
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/v1/school/auth/logout', { method: 'POST', credentials: 'same-origin' })
      if (response.status !== 204) throw new Error('Não foi possível sair. Tente novamente.')
      navigate('/login/admin', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível sair.')
    } finally {
      setBusy(false)
    }
  }

  if (status.kind === 'unauthorized') return <Navigate to="/login/admin" replace />
  if (status.kind === 'loading') return <main role="status">Verificando acesso...</main>
  if (status.kind === 'error') return <main role="alert">Não foi possível verificar a sessão. Tente novamente.</main>
  if (status.kind === 'changed') return <main className="admin-content"><h1>Senha alterada</h1><p>Entre novamente com sua nova senha.</p><button className="admin-primary-button" type="button" onClick={() => navigate('/login/admin', { replace: true })}>Ir para login</button></main>
  return (
    <main className="admin-content">
      {status.kind === 'change' ? (
        <form className="admin-card admin-school-form" onSubmit={changePassword}>
          <h1>Crie sua senha</h1>
          <p>Para concluir o primeiro acesso, escolha uma senha diferente da provisória.</p>
          <div className="admin-form-grid">
            <label>Nova senha<input required type="password" minLength={8} maxLength={256} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <label>Confirme a nova senha<input required type="password" minLength={8} maxLength={256} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
          </div>
          <button type="submit" className="admin-primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Salvar nova senha'}</button>
        </form>
      ) : (
        <section className="admin-card admin-school-form">
          <h1>Administração escolar</h1>
          <p>Instituição: {status.schoolName}</p>
          <p>Os demais recursos escolares ainda estão em desenvolvimento.</p>
          <button type="button" className="admin-secondary-button" onClick={logout} disabled={busy}>Sair</button>
        </section>
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
