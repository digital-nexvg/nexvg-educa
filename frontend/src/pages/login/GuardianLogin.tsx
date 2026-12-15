import React from 'react'
import { LoginForm } from '../../components/LoginForm/LoginForm'
import { LoginLayout } from '../../layouts/LoginLayout'

export const GuardianLoginPage: React.FC = () => {
  return (
    <LoginLayout
      title="Portal do Responsável"
      backgroundImage="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1200&h=1400&fit=crop"
    >
      <LoginForm requireSchoolIdentifier guardianLogin />
    </LoginLayout>
  )
}
