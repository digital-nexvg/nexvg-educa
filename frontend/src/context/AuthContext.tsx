import React from 'react'

export interface LoginFormData {
  email: string
  password: string
}

export interface AuthContextType {
  isAuthenticated: boolean
  login: (data: LoginFormData) => Promise<void>
  logout: () => void
}

export const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false)

  const login = async () => {
    throw new Error('A autenticação ainda não está disponível.')
  }

  const logout = () => {
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
