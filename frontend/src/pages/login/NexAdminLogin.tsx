import React from 'react'
import { LoginForm } from '../../components/LoginForm/LoginForm'
import { LoginLayout } from '../../layouts/LoginLayout'

export const NexAdminLoginPage: React.FC = () => (
  <LoginLayout
    title="Administração NEXVG"
    backgroundImage="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=1200&fit=crop"
  >
    <LoginForm adminLogin />
  </LoginLayout>
)
