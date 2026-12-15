import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from '../Input'

interface LoginFormProps {
  requireSchoolIdentifier?: boolean
  adminLogin?: boolean
  schoolAdminLogin?: boolean
  teacherLogin?: boolean
  studentLogin?: boolean
  guardianLogin?: boolean
}

const SchoolIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 21v-4h4v4" />
  </svg>
)

const EmailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)

const PasswordIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="10" width="16" height="11" rx="3" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
  </svg>
)

const EyeIcon = ({ visible }: { visible: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
    <circle cx="12" cy="12" r="2.5" />
    {!visible && <path d="M4 4l16 16" />}
  </svg>
)

export const LoginForm: React.FC<LoginFormProps> = ({ requireSchoolIdentifier = false, adminLogin = false, schoolAdminLogin = false, teacherLogin = false, studentLogin = false, guardianLogin = false }) => {
  const usernameLogin = adminLogin || schoolAdminLogin || teacherLogin || studentLogin
  const integratedLogin = usernameLogin || guardianLogin
  const navigate = useNavigate()
  const [schoolIdentifier, setSchoolIdentifier] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ schoolIdentifier?: string; email?: string; password?: string }>({})
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const errors: { schoolIdentifier?: string; email?: string; password?: string } = {}
    if (requireSchoolIdentifier && !schoolIdentifier.trim()) errors.schoolIdentifier = 'Informe o código da escola.'
    if (!email.trim()) errors.email = usernameLogin ? 'Informe seu usuário.' : 'Informe seu e-mail.'
    else if (usernameLogin && !/^[a-z0-9._-]{3,64}$/i.test(email.trim())) errors.email = 'Informe um usuário válido.'
    else if (!usernameLogin && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Informe um e-mail válido.'
    if (!password) errors.password = 'Informe sua senha.'
    setFieldErrors(errors)
    setNotice('')
    if (Object.keys(errors).length) return
    if (!integratedLogin) {
      setNotice('A autenticação ainda não está disponível nesta demonstração.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(studentLogin ? '/api/v1/student/auth/login' : guardianLogin ? '/api/v1/guardian/auth/login' : teacherLogin ? '/api/v1/teacher/auth/login' : schoolAdminLogin ? '/api/v1/school/auth/login' : '/api/v1/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username: email.trim(), password, ...(teacherLogin || studentLogin || guardianLogin ? { schoolIdentifier: schoolIdentifier.trim() } : {}) }),
      })
      if (response.status === 204) {
        navigate(studentLogin ? '/painel/alunos' : guardianLogin ? '/painel/responsavel' : teacherLogin ? '/painel/professor' : schoolAdminLogin ? '/painel/admin' : '/painel/adminnex', { replace: true })
      } else if (response.status === 401) {
        setNotice(teacherLogin || studentLogin || guardianLogin ? 'Credenciais inválidas ou acesso indisponível. Se a senha provisória expirou, contate sua escola.' : schoolAdminLogin ? 'Credenciais inválidas ou acesso indisponível. Se a senha provisória expirou, solicite outra à NEXVG.' : 'Usuário ou senha inválidos.')
      } else if (response.status === 429) {
        setNotice('Muitas tentativas. Tente novamente mais tarde.')
      } else {
        setNotice('Não foi possível acessar. Tente novamente mais tarde.')
      }
    } catch {
      setNotice('Não foi possível conectar ao servidor.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="login-form" noValidate>
      {requireSchoolIdentifier && (
        <Input
          id="school-identifier"
          name="schoolIdentifier"
          type="text"
          label="Código da escola"
          autoCapitalize="none"
          spellCheck={false}
          value={schoolIdentifier}
          onChange={(event) => {
            setSchoolIdentifier(event.target.value)
            setFieldErrors((current) => ({ ...current, schoolIdentifier: undefined }))
            setNotice('')
          }}
          error={fieldErrors.schoolIdentifier}
          placeholder="Ex.: colegio-alfa"
          icon={<SchoolIcon />}
        />
      )}
      <Input
        id="email"
        type={usernameLogin ? 'text' : 'email'}
        label={studentLogin ? 'Matrícula' : usernameLogin ? 'Usuário' : 'E-mail'}
        autoComplete="username"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value)
          setFieldErrors((current) => ({ ...current, email: undefined }))
          setNotice('')
        }}
        error={fieldErrors.email}
        placeholder={studentLogin ? 'Sua matrícula' : usernameLogin ? 'Seu usuário' : 'seuemail@exemplo.com'}
        icon={<EmailIcon />}
      />
      <Input
        id="password"
        type={showPassword ? 'text' : 'password'}
        label="Senha"
        autoComplete="current-password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value)
          setFieldErrors((current) => ({ ...current, password: undefined }))
          setNotice('')
        }}
        error={fieldErrors.password}
        placeholder="Digite sua senha"
        icon={<PasswordIcon />}
        endIcon={<EyeIcon visible={showPassword} />}
        endIconLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
        onEndIconClick={() => setShowPassword((current) => !current)}
      />
      <div className="login-form-actions">
        <button type="button" className="login-forgot" onClick={() => setNotice(teacherLogin || studentLogin || guardianLogin ? 'Contate a administração da sua escola.' : schoolAdminLogin ? 'Solicite uma nova senha provisória à NEXVG.' : 'A recuperação de senha ainda não está disponível nesta demonstração.')}>
          Esqueceu sua senha?
        </button>
      </div>
      {notice && <p className="login-notice" role="status">{notice}</p>}
      <button type="submit" className="login-submit" disabled={submitting}>
        {submitting ? 'Entrando...' : 'Entrar'} <span aria-hidden="true">→</span>
      </button>
    </form>
  )
}
