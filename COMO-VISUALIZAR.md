# 🎬 COMO VISUALIZAR O PROJETO - NEXVG Educação

## ✨ O Projeto Está Pronto para Visualizar!

Seguindo os passos abaixo, você poderá visualizar todas as interfaces criadas no seu navegador.

---

## 🚀 Passo a Passo para Iniciar

### **Passo 1: Abrir Terminal/PowerShell**

Navegue até a pasta do frontend:

```powershell
cd C:\Users\vFrot\OneDrive\NEXVG-EDUCACAO\frontend
```

### **Passo 2: Iniciar o Servidor**

Execute o comando:

```bash
npm run dev
```

Você verá uma saída como:

```
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### **Passo 3: Abrir no Navegador**

Clique no link ou digite no navegador:

```
http://localhost:5173
```

---

## 🎨 Páginas Disponíveis

### **1. Página Inicial (Home)**
```
http://localhost:5173/
```

**O que você verá:**
- Logo NEXVG Educa grande no topo
- Menu com 4 cards grandes
- Cada card tem:
  - Ícone (aluno, professor, família, engrenagem)
  - Título do portal
  - Descrição
  - Animação hover (cresce ao passar o mouse)
- Seção "Features" com 3 itens (Seguro, Rápido, Responsivo)
- Footer com copyright

**Interações:**
- Passe o mouse sobre cada card para ver a animação
- Clique em um card para ir para a página de login correspondente

---

### **2. Portal do Aluno**
```
http://localhost:5173/login/alunos
```

**O que você verá:**
- Imagem de fundo (aluno em prova) com animação de zoom
- Overlay escuro com gradient
- Box centralizado com:
  - Logo NEXVG Educa
  - Texto "Portal do Aluno"
  - Formulário com:
    - Campo "E-mail"
    - Campo "Senha"
    - Link "Esqueceu sua senha?"
    - Botão "Entrar"

**Interações:**
- Veja a animação de zoom na imagem
- Clique no formulário e teste a validação (deixe vazio)
- Digite e-mail e senha fictícios
- Clique em "Entrar" para ver o estado de carregamento
- Clique em "Esqueceu sua senha?" para ver o link

---

### **3. Portal do Professor**
```
http://localhost:5173/login/professor
```

**Similar ao Portal do Aluno, mas com:**
- Imagem de fundo diferente (professor na sala de aula)
- Texto "Portal do Professor"

---

### **4. Portal do Responsável**
```
http://localhost:5173/login/responsavel
```

**Similar aos portais anteriores, mas com:**
- Imagem de fundo diferente (família)
- Texto "Portal do Responsável"

---

### **5. Painel Administrativo**
```
http://localhost:5173/login/admin
```

**Similar aos portais de login, mas com:**
- Imagem de fundo diferente (dados/tecnologia)
- Texto "Painel Administrativo"
- Design mais corporativo

---

## 🎮 Funcionalidades para Testar

### **Navegação**
- [ ] Clique nos 4 cards da homepage
- [ ] Verifique se cada um vai para a página correta
- [ ] Clique no logo NEXVG para voltar para home (ainda não implementado)

### **Animações**
- [ ] Passe o mouse sobre os cards (devem crescer)
- [ ] Veja a animação de zoom na imagem de fundo (acontece infinitamente)
- [ ] Observe a transição suave ao clicar em um card

### **Responsividade**
- [ ] Redimensione a janela do navegador
- [ ] Abra as DevTools (F12)
- [ ] Clique no ícone de dispositivo (Ctrl + Shift + M)
- [ ] Teste em:
  - iPhone 12
  - iPad
  - Tela grande (desktop)

### **Formulário**
- [ ] Digite um e-mail
- [ ] Digite uma senha
- [ ] Clique em "Entrar" (vai simular carregamento por 1.5 segundos)
- [ ] Deixe os campos vazios e clique em "Entrar" (vai mostrar erro)
- [ ] Clique em "Esqueceu sua senha?" (link funciona, mas leva para #)

---

## 🔧 Troubleshooting

### **A página não carrega**

**Problema:** Conexão recusada em http://localhost:5173

**Solução:**
```powershell
# Verifique se o servidor está rodando
# Volta na aba do terminal e veja se há mensagem de erro

# Se a porta 5173 estiver ocupada:
npm run dev -- --port 3000

# Depois acesse:
# http://localhost:3000
```

### **Cache do navegador**

**Problema:** Página não atualiza com minhas mudanças

**Solução:**
- Pressione `Ctrl + Shift + Delete`
- Selecione "Cookies and other site data"
- Clique em "Clear data"
- Ou use Ctrl + Shift + R para reload sem cache

### **DevTools Respons

ividade não funciona**

**Problema:** A página não fica responsiva em modo mobile

**Solução:**
- Feche e abra as DevTools novamente
- Ou use F12 e depois Ctrl + Shift + M

---

## 📸 Screenshots

Aqui está o que você deve esperar ver:

### **HomePage**
```
┌─────────────────────────────────────┐
│          NEXVG Educa                │
│        Bem-vindo!                   │
├─────────────────────────────────────┤
│  ┌────────┐ ┌────────┐              │
│  │👨‍🎓Aluno │ │👨‍🏫Professor│            │
│  │        │ │        │              │
│  └────────┘ └────────┘              │
│  ┌────────┐ ┌────────┐              │
│  │👨‍👩‍👧Respons││⚙️ Admin  │            │
│  │        │ │        │              │
│  └────────┘ └────────┘              │
├─────────────────────────────────────┤
│  Features: Seguro, Rápido, Responsivo
└─────────────────────────────────────┘
```

### **Login Page**
```
┌─────────────────────────────────────┐
│   [Imagem com Zoom Animation]       │
│                                      │
│      ┌─────────────────────┐        │
│      │   NEXVG             │        │
│      │   Educa             │        │
│      ├─────────────────────┤        │
│      │ Portal do Aluno     │        │
│      │                     │        │
│      │ E-mail:             │        │
│      │ [______________]    │        │
│      │                     │        │
│      │ Senha:              │        │
│      │ [______________]    │        │
│      │                     │        │
│      │ Esqueceu...? link   │        │
│      │                     │        │
│      │ [  Entrar  ]        │        │
│      └─────────────────────┘        │
│   © 2024 NEXVG Educação             │
└─────────────────────────────────────┘
```

---

## 🎯 Checklist de Visualização

Depois de abrir o projeto, verifique:

- [ ] Página inicial carrega corretamente
- [ ] Logo NEXVG aparece bem no topo
- [ ] 4 cards são visíveis (Aluno, Professor, Responsável, Admin)
- [ ] Animação hover funciona (cards crescem)
- [ ] Clique em cada card vai para a página correta
- [ ] Imagem de fundo anima em cada login (zoom)
- [ ] Formulário é exibido corretamente
- [ ] Validação funciona (tente deixar vazio)
- [ ] Loading state funciona (clique em Entrar)
- [ ] Página é responsiva (teste em mobile)
- [ ] Sem erros no console (F12)
- [ ] Sem warnings de TypeScript
- [ ] Design fica profissional e moderno

---

## 🌐 Teste em Diferentes Navegadores

Recomendado testar em:

| Navegador | Versão | Status |
|-----------|--------|--------|
| Chrome | Última | ✅ Recomendado |
| Firefox | Última | ✅ Recomendado |
| Safari | Última | ✅ Recomendado |
| Edge | Última | ✅ Recomendado |

---

## 📱 Teste em Diferentes Dispositivos

Usando DevTools (F12 > Toggle device toolbar):

| Dispositivo | Resolução | Teste |
|-----------|-----------|-------|
| iPhone 12 | 390x844 | ✅ Responsivo |
| iPad | 768x1024 | ✅ Responsivo |
| Desktop | 1920x1080 | ✅ Responsivo |

---

## 🛑 Parar o Servidor

Quando terminar de visualizar:

No terminal, pressione:
```
Ctrl + C
```

Aparecerá a mensagem:
```
Terminate batch job (Y/N)? Y
```

---

## 📝 Notas Importantes

⚠️ **Lembre-se:**
- Isso é apenas o **frontend** (interface visual)
- O login não é funcional ainda
- Não há comunicação com banco de dados
- As credenciais não são validadas
- **NÃO use em produção**

A autenticação real será implementada nas próximas fases.

---

## 🚀 Próximas Etapas

Depois de visualizar o frontend, o próximo passo é:

1. **Implementar Backend** (Node.js + Express)
2. **Configurar Banco de Dados** (PostgreSQL + Prisma)
3. **Integrar Autenticação Real** (JWT/Sessions)
4. **Testar Isolamento Multi-Tenant**

---

## 📚 Documentação Relacionada

- 📄 [PROGRESSO.md](./PROGRESSO.md) - Status do projeto
- 📄 [frontend/README.md](./frontend/README.md) - Documentação frontend
- 📄 [frontend/GUIA-RAPIDO.md](./frontend/GUIA-RAPIDO.md) - Guia de desenvolvimento
- 📄 [URLS-ACESSO.md](./URLS-ACESSO.md) - Lista de URLs

---

**Divirta-se testando o projeto! 🎉**
