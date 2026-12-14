NEXVG Educação

Plataforma de Gestão Escolar | NEXVG Digital Solutions

Sobre o projeto

O NEXVG Educação é uma plataforma SaaS de gestão escolar desenvolvida pela NEXVG, destinada a instituições particulares de ensino fundamental e médio.

A proposta é oferecer um ambiente centralizado para administração escolar, gestão acadêmica e acompanhamento da vida escolar por alunos e responsáveis.

A plataforma será disponibilizada no modelo Multi-Tenant, permitindo que diversas instituições utilizem o mesmo sistema, mantendo seus dados, usuários, configurações e identidade visual isolados.

Status do projeto

Etapa atual: Fase 02 - Fundação Técnica (Parcialmente concluído).

**Frontend:** 🟡 PARCIAL
- Estrutura React + TypeScript + Vite + Tailwind CSS
- Páginas de login implementadas para todos os perfis
- Interfaces de demonstração; autenticação ainda não implementada

**Backend, Banco de Dados e Integração:** ⏳ EM ANDAMENTO
- Backend Express inicial com rota de saúde e esquema Prisma básico
- PostgreSQL ainda não configurado; conexão e migrações não validadas
- Autenticação, autorização e isolamento multi-tenant ainda não implementados

Consulte [PROGRESSO.md](./PROGRESSO.md) para detalhes da implementação atual.

Objetivos

* Centralizar a gestão administrativa e acadêmica das instituições.
* Facilitar o trabalho de professores, coordenadores e secretarias.
* Permitir que alunos acompanhem suas informações acadêmicas.
* Oferecer aos responsáveis acesso ao desempenho e à frequência dos alunos.
* Disponibilizar sites institucionais personalizados para cada escola.
* Criar uma plataforma escalável, segura e preparada para atender múltiplas instituições.

Público-alvo

Instituições particulares de ensino fundamental e médio.

A plataforma contará com diferentes perfis de acesso:

* Superadministrador NEXVG.
* Administrador escolar.
* Secretaria escolar.
* Coordenador pedagógico.
* Professor.
* Aluno.
* Responsável.

Módulos previstos

1. Administração NEXVG

* Cadastro e gerenciamento de instituições.
* Ativação e suspensão de escolas.
* Gerenciamento de planos e assinaturas.
* Controle de limites de utilização.
* Indicadores gerais da plataforma.

2. Administração escolar

* Cadastro de alunos e responsáveis.
* Cadastro de professores e funcionários.
* Gerenciamento de turmas e disciplinas.
* Matrículas e rematrículas.
* Organização do ano letivo.
* Comunicados e calendário escolar.

3. Área do professor

* Visualização de turmas e disciplinas atribuídas.
* Consulta de alunos.
* Registro de frequência.
* Cadastro de atividades.
* Lançamento de notas.
* Acompanhamento do desempenho acadêmico.

4. Portal do aluno

* Consulta de notas.
* Consulta de frequência.
* Visualização de atividades.
* Acesso a comunicados.
* Consulta ao calendário escolar.

5. Portal do responsável

* Acompanhamento de alunos vinculados.
* Alternância entre filhos.
* Consulta de notas e frequência.
* Visualização de atividades e comunicados.
* Acompanhamento da rotina escolar.

6. Site institucional

Cada escola poderá ter um site institucional personalizado, com:

* Logotipo e identidade visual.
* Cores e elementos da instituição.
* Apresentação da escola.
* Proposta pedagógica.
* Segmentos de ensino.
* Galeria de imagens.
* Informações de contato.
* Formulário de interesse ou matrícula.
* Acesso ao portal do sistema.

Arquitetura planejada

O projeto será desenvolvido utilizando uma arquitetura centralizada, baseada em um monólito modular, com separação entre frontend, backend e banco de dados.

Tecnologias previstas

Camada	Tecnologia
Frontend	React
Build	Vite
Linguagem	TypeScript
Estilização	Tailwind CSS
Backend	Node.js
Framework backend	Express
Banco de dados	PostgreSQL
ORM	Prisma
Hospedagem frontend	Vercel
Hospedagem backend	Railway
DNS e gerenciamento de domínio	Cloudflare
Versionamento	GitHub

As tecnologias e decisões arquiteturais deverão seguir o documento 02-ARQUITETURA.md.

Estrutura de acesso planejada

* Aplicação: app.nexvg.com.br
* API: api.nexvg.com.br

Cada instituição terá seu próprio contexto dentro da plataforma, com isolamento de dados e permissões.

Arquitetura Multi-Tenant

O NEXVG Educação utilizará uma estrutura Multi-Tenant com banco de dados PostgreSQL compartilhado.

Cada instituição terá seus próprios registros e configurações, identificados por um contexto de escola.

O isolamento deverá ser aplicado obrigatoriamente no backend, com mecanismos adicionais de proteção no banco de dados.

A segurança entre instituições é um requisito fundamental do projeto.

Nenhuma instituição poderá visualizar ou modificar informações pertencentes a outra instituição.

Estrutura do repositório

NEXVG-EDUCACAO/
│
├── docs/
│   ├── 01-PRD.md
│   ├── 02-ARQUITETURA.md
│   ├── 03-MODELO-DE-DADOS.md
│   ├── 04-REGRAS-DE-NEGOCIO.md
│   ├── 05-SEGURANCA.md
│   └── 06-ROADMAP.md
│
├── backend/                  # Fundação inicial (Fase 02)
├── frontend/                 # Interfaces iniciais (Fase 02)
│   ├── src/
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── context/          # Context API
│   │   ├── layouts/          # Layouts
│   │   ├── pages/            # Páginas (login, home)
│   │   ├── App.tsx           # Roteamento
│   │   └── index.css         # Estilos globais
│   ├── tailwind.config.js    # Tailwind configurado
│   ├── package.json
│   └── README.md
│
├── AGENTS.md                 # Instruções para agentes
├── PROGRESSO.md              # Status de implementação
└── README.md                 # Este arquivo

Documentação

Os documentos abaixo são a referência oficial para o desenvolvimento:

Documento	Finalidade
01-PRD.md	Requisitos e funcionalidades do produto
02-ARQUITETURA.md	Arquitetura e tecnologias
03-MODELO-DE-DADOS.md	Entidades e relacionamentos do banco
04-REGRAS-DE-NEGOCIO.md	Regras e comportamentos do sistema
05-SEGURANCA.md	Segurança e proteção de dados
06-ROADMAP.md	Fases e planejamento de desenvolvimento
AGENTS.md	Instruções para agentes de programação

Antes de implementar qualquer funcionalidade, consulte a documentação relacionada.

Segurança e privacidade

O sistema poderá armazenar informações pessoais e acadêmicas de crianças e adolescentes.

Por isso, segurança e privacidade deverão ser consideradas desde o início do desenvolvimento.

Diretrizes obrigatórias:

* Isolamento rigoroso entre instituições.
* Autenticação e autorização no backend.
* Senhas armazenadas com hash seguro.
* Controle de permissões por perfil e contexto.
* Auditoria de alterações acadêmicas.
* Proteção de sessões e credenciais.
* Backups e procedimentos de recuperação.
* Aplicação dos princípios da LGPD.
* Utilização de dados fictícios durante o desenvolvimento e os testes.

Escopo inicial (MVP)

A primeira versão terá como prioridade:

1. Fundação técnica e infraestrutura.
2. Banco de dados e arquitetura Multi-Tenant.
3. Autenticação e controle de permissões.
4. Painel administrativo NEXVG.
5. Administração escolar.
6. Cadastro de alunos, responsáveis e professores.
7. Gerenciamento de turmas e disciplinas.
8. Matrículas e organização acadêmica.
9. Frequência e notas.
10. Atividades e comunicados.
11. Portal do aluno e responsável.
12. Site institucional configurável.

Funcionalidades como gestão financeira escolar, boletos, aplicativo nativo e inteligência artificial pedagógica ficam fora do escopo inicial.

Diretrizes de desenvolvimento

O desenvolvimento deverá seguir estas orientações:

* Trabalhar de forma incremental, fase por fase.
* Não implementar o sistema inteiro em uma única etapa.
* Consultar os documentos antes de tomar decisões técnicas.
* Preservar as decisões arquiteturais já estabelecidas.
* Priorizar segurança, organização e manutenção do código.
* Evitar dependências desnecessárias.
* Criar testes para funcionalidades críticas.
* Validar o isolamento entre instituições desde o início.
* Atualizar a documentação quando decisões forem alteradas.

O arquivo AGENTS.md contém as instruções completas que deverão orientar os agentes de programação.

## 🚀 Como Começar

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse: `http://localhost:5173`

### Backend

Consulte [backend/README.md](./backend/README.md) para iniciar a API e executar os testes.
A rota de saúde informa apenas que a API está em execução; ela não verifica o banco.

### Próximas Etapas

1. **Banco de Dados** - Disponibilizar PostgreSQL e validar conexão com Prisma
2. **Multi-tenant** - Modelar entidades, migrações e isolamento
3. **Autenticação** - Implementar acesso seguro e autorização
4. **Painel NEXVG** - Integrar cadastro de escolas ao backend

Consulte [PROGRESSO.md](./PROGRESSO.md) e [frontend/GUIA-RAPIDO.md](./frontend/GUIA-RAPIDO.md) para mais detalhes.

Roadmap

O desenvolvimento será dividido em 12 fases:

1. Preparação do projeto.
2. Fundação técnica e infraestrutura.
3. Banco de dados e Multi-Tenant.
4. Autenticação e autorização.
5. Administração NEXVG.
6. Administração escolar.
7. Estrutura acadêmica e matrículas.
8. Módulo professor.
9. Portal do aluno e responsável.
10. Comunicação e calendário.
11. Site institucional.
12. Testes, preparação e lançamento.

O avanço entre as fases deverá respeitar os critérios de conclusão definidos em 06-ROADMAP.md.

Propriedade do projeto

O NEXVG Educação é um produto desenvolvido e mantido pela NEXVG Digital Solutions.

A plataforma será comercializada no modelo de assinatura, concedendo às instituições o direito de utilização conforme os planos e condições contratados.

O código-fonte e a propriedade intelectual do produto permanecerão sob controle da NEXVG, respeitando as licenças de tecnologias e bibliotecas de terceiros.

Observação

Este repositório representa a base documental e técnica do NEXVG Educação.

A implementação da aplicação será iniciada após a consolidação da documentação e a conclusão da fase de preparação.