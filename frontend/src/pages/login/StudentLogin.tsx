import React from 'react'
import { LoginForm } from '../../components/LoginForm/LoginForm'
import { LoginLayout } from '../../layouts/LoginLayout'

export const StudentLoginPage: React.FC = () => {
  return (
    <LoginLayout
      title="Portal do Aluno"
      backgroundImage="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&h=1400&fit=crop"
    >
      <LoginForm requireSchoolIdentifier studentLogin />
    </LoginLayout>
  )
}
