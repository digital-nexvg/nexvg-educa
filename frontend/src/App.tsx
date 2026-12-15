import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { HomePage } from './pages/HomePage'
import { StudentLoginPage } from './pages/login/StudentLogin'
import { TeacherLoginPage } from './pages/login/TeacherLogin'
import { GuardianLoginPage } from './pages/login/GuardianLogin'
import { AdminLoginPage } from './pages/login/AdminLogin'
import { NexAdminLoginPage } from './pages/login/NexAdminLogin'
import { NexAdminPreview } from './pages/NexAdminPreview'
import { PortalPreview } from './pages/PortalPreview'
import { ProtectedNexAdmin } from './pages/ProtectedNexAdmin'
import { ProtectedSchoolAdmin } from './pages/ProtectedSchoolAdmin'
import './index.css'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login/alunos" element={<StudentLoginPage />} />
          <Route path="/login/professor" element={<TeacherLoginPage />} />
          <Route path="/login/responsavel" element={<GuardianLoginPage />} />
          <Route path="/login/admin" element={<AdminLoginPage />} />
          <Route path="/login/adminnex" element={<NexAdminLoginPage />} />
          <Route path="/painel/adminnex" element={<ProtectedNexAdmin />} />
          <Route path="/painel/admin" element={<ProtectedSchoolAdmin />} />
          <Route path="/painel/professor" element={<ProtectedSchoolAdmin teacher />} />
          <Route path="/painel/alunos" element={<ProtectedSchoolAdmin student />} />
          <Route path="/painel/responsavel" element={<ProtectedSchoolAdmin guardian />} />
          <Route path="/previsualizacao/adminnex" element={<NexAdminPreview />} />
          <Route path="/previsualizacao/admin" element={<PortalPreview key="admin" profile="admin" />} />
          <Route path="/previsualizacao/professor" element={<PortalPreview key="professor" profile="professor" />} />
          <Route path="/previsualizacao/alunos" element={<PortalPreview key="alunos" profile="alunos" />} />
          <Route path="/previsualizacao/responsavel" element={<PortalPreview key="responsavel" profile="responsavel" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
