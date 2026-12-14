# Guia Rápido - Frontend NEXVG Educação

## 🚀 Iniciar o Projeto

```bash
cd frontend
npm install
npm run dev
```

Acesse: `http://localhost:5173`

## 📂 Estrutura de Pastas

```
src/
├── components/     # Componentes reutilizáveis
├── context/        # Context API (autenticação)
├── layouts/        # Layouts globais
├── pages/          # Páginas principais
│   ├── login/      # Páginas de login
│   └── HomePage.tsx
├── types/          # Tipos TypeScript
├── App.tsx         # Roteamento principal
├── main.tsx        # Entrada da aplicação
└── index.css       # Estilos globais
```

## 🔗 Rotas

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/` | HomePage | Página inicial com portais |
| `/login/alunos` | StudentLoginPage | Login para alunos |
| `/login/professor` | TeacherLoginPage | Login para professores |
| `/login/responsavel` | GuardianLoginPage | Login para responsáveis |
| `/login/admin` | AdminLoginPage | Login para administrador |

## 🎨 Componentes Principais

### LoginForm
- Formulário de login reutilizável
- Validação de campos
- Tratamento de erros
- Loading state

```tsx
<LoginForm onSubmit={handleLogin} isLoading={false} />
```

### LoginLayout
- Layout padrão para páginas de login
- Background com animação de zoom
- Glassmorphism design

```tsx
<LoginLayout
  title="Seu Título"
  backgroundImage="https://imagem.url"
>
  {/* conteúdo */}
</LoginLayout>
```

### AuthContext
- Gerenciamento de autenticação
- Hook `useAuth()` para acessar

```tsx
const { isAuthenticated, login, logout } = useAuth()
```

## 💅 Tailwind CSS

### Classes Úteis

```css
/* Layout */
flex items-center justify-center
w-full max-w-md
p-4 sm:p-6 lg:p-8

/* Cores */
bg-blue-600 hover:bg-blue-700
text-white text-gray-300
border border-gray-300

/* Responsividade */
sm: 640px
md: 768px
lg: 1024px
xl: 1280px

/* Animações */
animate-zoomInOut
hover:scale-105
transition-all duration-300
```

### Adicionar Nova Animação

No `tailwind.config.js`:
```js
theme: {
  extend: {
    keyframes: {
      myAnimation: {
        '0%': { opacity: '0' },
        '100%': { opacity: '1' },
      },
    },
    animation: {
      myAnimation: 'myAnimation 1s ease-in',
    },
  },
}
```

## 🔄 Fluxo de Desenvolvimento

### 1. Criar um Novo Componente

```tsx
// src/components/MeuComponente/MeuComponente.tsx
import React from 'react'

interface Props {
  title: string
}

export const MeuComponente: React.FC<Props> = ({ title }) => {
  return <div className="p-4">{title}</div>
}
```

### 2. Criar uma Nova Página

```tsx
// src/pages/MinhaPage.tsx
import React from 'react'
import { MeuComponente } from '../components/MeuComponente/MeuComponente'

export const MinhaPage: React.FC = () => {
  return (
    <div>
      <MeuComponente title="Teste" />
    </div>
  )
}
```

### 3. Adicionar Rota

No `src/App.tsx`:
```tsx
<Route path="/minha-pagina" element={<MinhaPage />} />
```

## 🧪 Testes

```bash
# TypeScript check
npx tsc --noEmit

# Build
npm run build

# Linting
npm run lint

# Preview da build
npm run preview
```

## 📦 Build para Produção

```bash
npm run build
```

Arquivos gerados em `dist/`
- `dist/index.html` - Arquivo HTML
- `dist/assets/` - CSS e JS compilado

## 🌐 Variáveis de Ambiente

Criar arquivo `.env.local` (não versionar):
```
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=NEXVG Educação
```

Usar em componentes:
```tsx
const apiUrl = import.meta.env.VITE_API_URL
```

## 🔗 Adicionar Dependências

```bash
npm install nome-do-pacote
npm install -D nome-do-pacote-dev
```

Atualizar `package.json` automaticamente.

## 🚨 Troubleshooting

### Porta 5173 já está em uso
```bash
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5173
kill -9 <PID>
```

### Cache do navegador
Ctrl + Shift + Delete (ou Cmd + Shift + Delete no Mac)

### Erros de TypeScript
```bash
npx tsc --noEmit
```

## 📚 Referências

- [React Docs](https://react.dev)
- [TypeScript Docs](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [React Router](https://reactrouter.com)
- [Vite](https://vitejs.dev)

## 📞 Próximos Passos

1. Implementar backend (Express)
2. Integrar com autenticação real
3. Conectar ao banco de dados
4. Adicionar mais páginas/componentes
5. Implementar validações avançadas
6. Adicionar testes unitários
