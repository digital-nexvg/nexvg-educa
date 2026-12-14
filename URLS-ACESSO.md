# 🌐 URLs de Acesso - NEXVG Educação

## 🚀 Ambiente de Desenvolvimento

Quando você executar `npm run dev` na pasta frontend, o servidor iniciará em:

### Local
```
http://localhost:5173
```

### Rotas Disponíveis

| Rota | Nome da Página | Descrição | Acesso |
|------|----------------|-----------|--------|
| `/` | HomePage | Página inicial com menu de portais | Público |
| `/login/alunos` | StudentLoginPage | Login para alunos | Público |
| `/login/professor` | TeacherLoginPage | Login para professores | Público |
| `/login/responsavel` | GuardianLoginPage | Login para responsáveis | Público |
| `/login/admin` | AdminLoginPage | Login para administrador escolar | Público |
| `/login/adminnex` | NexAdminLoginPage | Login para administrador NEXVG | Público |
| `/*` | Redireciona | Qualquer URL inválida | → / |

---

## 📱 URLs de Teste

Clique nos links abaixo para acessar cada página (quando o servidor estiver rodando):

### Página Inicial
- [http://localhost:5173](http://localhost:5173) - **Home Page**

### Portais de Login
- [http://localhost:5173/login/alunos](http://localhost:5173/login/alunos) - **Portal do Aluno**
- [http://localhost:5173/login/professor](http://localhost:5173/login/professor) - **Portal do Professor**
- [http://localhost:5173/login/responsavel](http://localhost:5173/login/responsavel) - **Portal do Responsável**
- [http://localhost:5173/login/admin](http://localhost:5173/login/admin) - **Administração Escolar**
- [http://localhost:5173/login/adminnex](http://localhost:5173/login/adminnex) - **Administração NEXVG**

---

## 🎮 Como Testar

### 1. Iniciar o Servidor
```bash
cd C:\Users\vFrot\OneDrive\NEXVG-EDUCACAO\frontend
npm run dev
```

### 2. Abrir no Navegador
```
http://localhost:5173
```

### 3. Testar a Navegação
- Clique nos cards da homepage para ir a cada portal
- Veja a imagem fixa de fundo
- Preencha o formulário com dados fictícios
- Clique em "Entrar" para ver o aviso de que a autenticação ainda não está disponível
- Teste a validação deixando campos vazios

---

## 📋 Formulários de Teste

Você pode usar qualquer e-mail e senha fictícios:

### Exemplo 1 - Aluno
```
E-mail: joao@escola.com.br
Senha: 12345678
```

### Exemplo 2 - Professor
```
E-mail: prof@escola.com.br
Senha: senha123
```

### Exemplo 3 - Responsável
```
E-mail: pai@email.com
Senha: abc123xyz
```

### Exemplo 4 - Admin
```
E-mail: admin@nexvg.com.br
Senha: super@senha
```

---

## 🔍 Componentes de Teste

### HomePage
- Verificar animação dos cards
- Testar hover effect
- Verificar responsividade (redimensione a janela)
- Testar clique em cada card

### LoginPages
- Verificar a imagem fixa de fundo
- Preencher formulário
- Testar validação de campos vazios
- Verificar mensagem de erro
- Testar click em "Esqueceu sua senha" (link)

### Mobile
1. Abra DevTools (F12)
2. Clique em "Toggle device toolbar" (Ctrl + Shift + M)
3. Selecione um dispositivo (iPhone 12, Samsung Galaxy, etc)
4. Teste a responsividade

---

## 🛠️ Troubleshooting

### Porta 5173 Ocupada
```bash
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Ou use outra porta
npm run dev -- --port 3000
```

### Cache do Navegador
- Pressione `Ctrl + Shift + Delete` (ou `Cmd + Shift + Delete` no Mac)
- Selecione "Cookies and other site data"
- Selecione todo o tempo
- Clique em "Clear data"

### Recarregar a Página
- `Ctrl + R` (ou `Cmd + R` no Mac)
- Ou `Ctrl + Shift + R` para recarregar sem cache

---

## 📊 Build para Produção

Quando pronto para publicar:

```bash
npm run build
npm run preview
```

Arquivos gerados em `frontend/dist/`

---

## 🔗 Links Úteis

| Recurso | URL |
|---------|-----|
| React Docs | https://react.dev |
| TypeScript | https://www.typescriptlang.org |
| Tailwind CSS | https://tailwindcss.com |
| React Router | https://reactrouter.com |
| Vite | https://vitejs.dev |
| Axios | https://axios-http.com |

---

## 📝 Notas Importantes

⚠️ **Lembre-se:**
- O login não é funcional ainda (apenas mockado)
- As credenciais não são validadas
- Não há comunicação com backend
- Não há persistência de dados
- **NÃO use em produção sem backend seguro**

A autenticação real será implementada na **Fase 04 - Autenticação e Autorização**.

---

## ✅ Checklist de Teste

- [ ] Homepage carrega corretamente
- [ ] Animação de zoom funciona na homepage
- [ ] Cards respondeem ao hover
- [ ] Clique nos cards navega para o portal correto
- [ ] Imagem de fundo anima em cada login
- [ ] Formulário valida campos vazios
- [ ] Link "Esqueceu sua senha" funciona (placeholder)
- [ ] Responsivo em mobile
- [ ] Responsivo em tablet
- [ ] Responsivo em desktop
- [ ] Sem erros de console
- [ ] Sem warnings de TypeScript

---

**Próxima Etapa:** Implementar Backend (Node.js + Express + PostgreSQL)
