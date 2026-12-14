import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { NexAdminPreview } from './NexAdminPreview'

export function ProtectedNexAdmin() {
  const [status, setStatus] = useState<'loading' | 'allowed' | 'unauthorized' | 'error'>('loading')
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/admin/auth/session', { credentials: 'same-origin', signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) {
          setStatus('unauthorized')
          return
        }
        if (response.status !== 200 || !response.headers.get('content-type')?.includes('application/json')) {
          setStatus('error')
          return
        }
        const data: unknown = await response.json()
        setStatus(typeof data === 'object' && data !== null && 'authenticated' in data &&
          data.authenticated === true ? 'allowed' : 'error')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })
    return () => controller.abort()
  }, [])

  async function logout() {
    try {
      const response = await fetch('/api/v1/admin/auth/logout', { method: 'POST', credentials: 'same-origin' })
      if (response.status !== 204) throw new Error('Falha ao encerrar sessão.')
      navigate('/login/adminnex', { replace: true })
    } catch {
      setStatus('error')
    }
  }

  if (status === 'unauthorized') return <Navigate to="/login/adminnex" replace />
  if (status === 'loading') return <main role="status">Verificando acesso...</main>
  if (status === 'error') return <main role="alert">Não foi possível verificar ou encerrar a sessão. Tente novamente.</main>
  return <NexAdminPreview authenticated onLogout={logout} />
}
