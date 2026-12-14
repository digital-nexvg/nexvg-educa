import React from 'react'
import { LoginForm } from '../../components/LoginForm/LoginForm'
import { LoginLayout } from '../../layouts/LoginLayout'

export const TeacherLoginPage: React.FC = () => {
  return (
    <LoginLayout
      title="Portal do Professor"
      backgroundImage="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&h=1400&fit=crop"
    >
      <LoginForm requireSchoolIdentifier teacherLogin />
    </LoginLayout>
  )
}
