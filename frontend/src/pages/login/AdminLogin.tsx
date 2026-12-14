import React from 'react'
import { LoginForm } from '../../components/LoginForm/LoginForm'
import { LoginLayout } from '../../layouts/LoginLayout'

export const AdminLoginPage: React.FC = () => {
  return (
    <LoginLayout
      title="Administração Escolar"
      backgroundImage="https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1600&h=1200&fit=crop"
    >
      <LoginForm schoolAdminLogin />
    </LoginLayout>
  )
}
