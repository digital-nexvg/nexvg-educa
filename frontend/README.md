# Frontend - NEXVG Educação

## Visão Geral

Frontend moderno da plataforma NEXVG Educação desenvolvido com React, TypeScript, Vite e Tailwind CSS.

## Arquitetura do Projeto

```
src/
├── assets/              # Imagens e recursos estáticos
├── components/          # Componentes reutilizáveis
│   └── LoginForm/      # Componente do formulário de login
├── context/            # Context API (autenticação, etc)
├── layouts/            # Layouts globais
├── pages/              # Páginas da aplicação
│   ├── login/          # Páginas de login por perfil
│   │   ├── StudentLogin.tsx
│   │   ├── TeacherLogin.tsx
│   │   ├── GuardianLogin.tsx
│   │   ├── AdminLogin.tsx
│   │   └── NexAdminLogin.tsx
│   └── HomePage.tsx    # Página inicial
├── types/              # Tipos TypeScript globais
├── App.tsx             # Componente raiz com rotas
└── index.css           # Estilos globais com Tailwind
```

## Tecnologias

- **React** 19.3.1 - Biblioteca de UI
- **TypeScript** - Tipagem estática
- **Vite** 8.4.3 - Build tool e dev server
- **Tailwind CSS** 4.3.5 - Framework de CSS utilitário
- **React Router** 7.18.7 - Roteamento de páginas
- **Axios** 1.22.0 - Cliente HTTP

## Funcionalidades Implementadas

### ✅ Fase 02 - Fundação Técnica (Parcial)

#### Páginas de Login
- **Portal do Aluno** (`/login/alunos`)
  - Interface moderna com fundo contextuado
  - Imagem de fundo fixa
  - Formulário validado

- **Portal do Professor** (`/login/professor`)
  - Layout similar ao do aluno
  - Imagem de fundo contextualizada

- **Portal do Responsável** (`/login/responsavel`)
  - Interface para pais/responsáveis
  - Imagem de fundo apropriada

- **Administração Escolar** (`/login/admin`)
  - Interface para administradores de instituições

- **Administração NEXVG** (`/login/adminnex`)
  - Interface para administração da plataforma

Os logins NEXVG, do administrador escolar, do professor, do aluno e do
responsável estão integrados ao backend. O primeiro acesso com senha provisória
exige sua troca.
O painel escolar permite cadastrar e editar alunos, marcar documentos entregues e
vincular uma turma inicial, além de mostrar os totais de alunos, professores e turmas.
Alterações de turma, dados de saúde e anexos ainda não estão disponíveis.
O cadastro de alunos destina-se somente a dados fictícios por enquanto; o aviso
na interface não impede tecnicamente o cadastro de dados reais.
As ações de saída e solicitação de exclusão não executam a exclusão definitiva.
Os logins de professor, aluno e responsável validam no backend o código da
escola e o vínculo do usuário. Os painéis de aluno e responsável ainda não
exibem dados acadêmicos integrados.

Os painéis podem ser visualizados em `/previsualizacao/adminnex`,
`/previsualizacao/admin`, `/previsualizacao/professor`,
`/previsualizacao/alunos` e `/previsualizacao/responsavel`. Essas rotas são
públicas e contêm somente demonstrações sem dados reais ou persistência; não são
painéis protegidos. Cadastros e alterações estão desabilitados até a integração.

#### Página Inicial
- Galeria de portais com cards interativos
- Navegação direta para cada portal de login
- Design responsivo
- Features destacadas

#### Componentes Reutilizáveis
- `LoginForm` - Formulário de login com validação
- `LoginLayout` - Layout padrão para páginas de login
- `AuthProvider` - Context para gerenciamento de autenticação

## Estilos e Design

### Animações
- Imagem de fundo fixa nas páginas de login
- **Hover effects** nos cards
- **Transições suaves** entre estados

### Paleta de Cores
- Fundo escuro com gradientes
- Destaques em azul, roxo, verde e vermelho
- Campos translúcidos sobre a imagem de fundo

### Responsividade
- Mobile-first design
- Breakpoints: sm (640px), md (768px), lg (1024px)
- Funciona perfeitamente em qualquer dispositivo

## Como Executar

### Desenvolvimento
```bash
cd frontend
npm install
npm run dev
```
A aplicação estará disponível em `http://localhost:5173`

### Build para Produção
```bash
npm run build
npm run preview
```

Na Vercel, configure `frontend` como diretório raiz do projeto. O arquivo
`vercel.json` encaminha as rotas do React para `index.html`, permitindo abrir
links diretamente e atualizar a página.

Na branch de desenvolvimento, `/api` é encaminhado ao backend de desenvolvimento
no Railway. Essa configuração não deve ser promovida para produção. Para testes
com o servidor Vite, `DEV_API_TARGET` pode apontar para esse backend; a origem do
frontend deve corresponder a `APP_ORIGIN` no backend.

### Linting
```bash
npm run lint
```

## Próximas Etapas

### Fase 02 (Continuação)
1. ✅ Criar estrutura frontend
2. ✅ Implementar páginas de login
3. ✅ Configurar React Router
4. ⏳ Integração com backend (parcial)
5. ⏳ Autenticação (parcial para administradores)

### Fase 03 (Backend)
- [ ] Criar servidor Node.js + Express
- [ ] Configurar PostgreSQL + Prisma
- [ ] Implementar banco de dados
- [ ] Validar isolamento multi-tenant

### Fase 04 (Autenticação)
- [x] Implementar endpoints de login para administradores
- [x] Hash de senhas com Argon2id
- [x] Sessões persistidas
- [ ] Recuperação de senha

## Notas de Segurança

⚠️ **Em desenvolvimento**: somente os acessos administrativos estão
integrados. Não utilizar dados reais de escolas antes da conclusão das
proteções, testes e preparação operacional.

## Estrutura de Variáveis de Ambiente

Criar arquivo `.env` na raiz do frontend:
```
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=NEXVG Educação
```

## Contribuições

Seguir o documento [AGENTS.md](/AGENTS.md) para guidelines de desenvolvimento.
