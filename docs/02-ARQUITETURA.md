ARQUITETURA DO SISTEMA — NEXVG EDUCAÇÃO

Versão: 1.0
Produto: NEXVG Educação
Empresa responsável: NEXVG | Digital Solutions
Modelo: SaaS Multi-Tenant
Status: Arquitetura inicial aprovada para orientar o desenvolvimento

⸻

1. OBJETIVO DESTE DOCUMENTO

Este documento define a arquitetura técnica do NEXVG Educação, estabelecendo como o sistema deverá ser estruturado, desenvolvido, integrado, protegido e preparado para crescimento.

Ele complementa o documento 01-PRD.md, que define os requisitos funcionais e a visão do produto.

Todas as decisões de implementação deverão respeitar este documento. Caso seja necessário alterar alguma decisão arquitetural, o impacto deverá ser avaliado e a documentação atualizada antes da implementação.

2. VISÃO GERAL DA ARQUITETURA

O NEXVG Educação será desenvolvido como uma plataforma SaaS centralizada, capaz de atender diversas instituições de ensino por meio de uma única aplicação.

A arquitetura deverá permitir que centenas de escolas utilizem a plataforma simultaneamente, mantendo seus dados, usuários, configurações e identidade visual isolados.

A aplicação será organizada inicialmente como um monólito modular, evitando a complexidade desnecessária de microserviços.

2.1. Componentes principais

A plataforma será composta por:

* Frontend: interface utilizada pelos usuários.
* Backend: processamento das regras de negócio e controle de acesso.
* Banco de dados: armazenamento centralizado das informações.
* Serviço de autenticação: identificação e gerenciamento de sessões.
* Infraestrutura: hospedagem, publicação e monitoramento.
* Sites institucionais: páginas públicas personalizadas de cada escola.

2.2. Fluxo geral

O usuário acessa a plataforma pelo navegador.

O frontend envia solicitações ao backend por meio de uma API.

O backend valida a autenticação, identifica a instituição vinculada à sessão, verifica as permissões e executa as regras de negócio.

O banco PostgreSQL armazena e fornece os dados autorizados.

O frontend apresenta as informações de acordo com o perfil e as permissões do usuário.

O frontend nunca será responsável por decidir sozinho quais dados podem ser acessados.

3. TECNOLOGIAS DEFINIDAS

A primeira versão utilizará as seguintes tecnologias:

Camada	Tecnologia
Frontend	React
Linguagem frontend	TypeScript
Build	Vite
Estilização	Tailwind CSS
Backend	Node.js
Framework backend	Express
Linguagem backend	TypeScript
Banco de dados	PostgreSQL
ORM	Prisma
Versionamento	Git e GitHub
Frontend em produção	Vercel
Backend e banco	Railway
DNS e gerenciamento de domínio	Cloudflare

As versões das dependências deverão ser estáveis e compatíveis entre si. O projeto deverá manter seus arquivos de dependências e lockfiles versionados.

Não adicionar tecnologias, bibliotecas ou serviços externos sem avaliar sua necessidade e compatibilidade com a arquitetura.

4. ARQUITETURA MULTI-TENANT

Este é um dos princípios mais importantes do NEXVG Educação.

A plataforma deverá funcionar com uma única aplicação centralizada, atendendo várias escolas.

Cada escola será considerada um tenant, ou seja, uma instituição independente dentro da plataforma.

4.1. Modelo de funcionamento

Exemplo:

* Colégio Alfa.
* Escola Beta.
* Instituto Gama.

As três instituições utilizarão a mesma aplicação, o mesmo backend e a mesma infraestrutura de banco de dados.

Entretanto, cada instituição terá:

* Cadastro próprio.
* Usuários próprios.
* Alunos e responsáveis próprios.
* Professores próprios.
* Turmas e disciplinas próprias.
* Dados acadêmicos próprios.
* Configurações próprias.
* Identidade visual própria.
* Site institucional próprio.

4.2. Identificação da instituição

O endereço principal do sistema será:

app.nexvg.com.br

Inicialmente, cada instituição poderá ser identificada por uma rota própria.

Exemplos:

app.nexvg.com.br/colegio-alfa

app.nexvg.com.br/escola-beta

A identificação visual da escola poderá ser apresentada na interface após a resolução do tenant.

Importante: a rota ou o identificador da escola não será considerado mecanismo de segurança.

A instituição deverá ser identificada e validada no backend, utilizando os vínculos autorizados do usuário autenticado.

Nunca confiar em um school_id enviado livremente pelo frontend.

4.3. Isolamento dos dados

O banco de dados será compartilhado, mas as informações de cada escola deverão permanecer isoladas.

As entidades pertencentes a uma instituição deverão possuir relacionamento com a entidade School, normalmente por meio de school_id.

Toda consulta, criação, alteração ou exclusão de dados deverá respeitar o contexto da instituição.

O backend deverá:

1. Identificar a instituição autorizada.
2. Validar o vínculo do usuário com a instituição.
3. Verificar as permissões necessárias.
4. Aplicar o filtro de instituição nas operações.
5. Impedir acesso a informações de outros tenants.

O isolamento deverá ser implementado na camada de serviços e reforçado por políticas de segurança no PostgreSQL, incluindo Row Level Security (RLS), quando aplicável.

O contexto utilizado pelo RLS deverá ser definido de forma segura dentro da transação ou conexão do banco, sem depender de valores arbitrários enviados pelo cliente.

4.4. Testes obrigatórios

Desde o início, deverão existir pelo menos duas escolas fictícias para testar o isolamento.

Exemplo:

Um administrador da Escola Alfa não poderá consultar, alterar ou excluir informações da Escola Beta.

Esse princípio deverá ser testado em todos os módulos que manipulam dados escolares.

5. ARQUITETURA DO BACKEND

O backend será desenvolvido com Node.js, Express e TypeScript.

Ele será responsável por:

* Autenticação.
* Autorização.
* Identificação dos tenants.
* Regras de negócio.
* Validação dos dados.
* Comunicação com o PostgreSQL.
* Registro de auditoria.
* Gerenciamento de sessões.
* Exposição das APIs.

5.1. Organização modular

O backend deverá ser organizado por domínios funcionais.

Estrutura inicial sugerida:

backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   ├── config/
│   ├── database/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── schools/
│   │   ├── users/
│   │   ├── memberships/
│   │   ├── roles/
│   │   ├── students/
│   │   ├── guardians/
│   │   ├── teachers/
│   │   ├── classes/
│   │   ├── subjects/
│   │   ├── enrollments/
│   │   ├── academic-years/
│   │   ├── assessments/
│   │   ├── grades/
│   │   ├── attendance/
│   │   ├── activities/
│   │   ├── announcements/
│   │   ├── notifications/
│   │   ├── subscriptions/
│   │   └── audit/
│   │
│   ├── shared/
│   │   ├── errors/
│   │   ├── utils/
│   │   ├── validators/
│   │   └── types/
│   │
│   ├── app.ts
│   └── server.ts
│
├── tests/
├── .env.example
├── package.json
└── tsconfig.json

A estrutura poderá evoluir conforme a implementação, desde que mantenha a separação de responsabilidades.

5.2. Responsabilidade dos módulos

Cada módulo deverá concentrar as funcionalidades de um domínio específico.

Exemplo:

O módulo students será responsável pelo cadastro, consulta, atualização e gerenciamento dos alunos.

O módulo attendance será responsável pelo registro e consulta de frequência.

O módulo grades será responsável pelas notas e resultados acadêmicos.

Os módulos não deverão concentrar regras de negócio de domínios que não lhes pertencem.

5.3. Organização interna dos módulos

Sempre que fizer sentido, utilizar a seguinte organização:

students/
├── student.routes.ts
├── student.controller.ts
├── student.service.ts
├── student.repository.ts
├── student.schema.ts
└── student.types.ts

Responsabilidades:

* Routes: definição dos endpoints.
* Controller: recebimento e resposta das requisições.
* Service: execução das regras de negócio.
* Repository: acesso e persistência dos dados.
* Schema: validação dos dados recebidos.
* Types: tipagens específicas do módulo.

Evitar controllers com regras de negócio complexas.

6. ARQUITETURA DO FRONTEND

O frontend será desenvolvido com React, Vite e TypeScript.

A interface deverá ser moderna, profissional, responsiva e preparada para diferentes perfis de usuários.

A experiência deverá funcionar em computadores, tablets e celulares.

6.1. Organização inicial

frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   ├── contexts/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── modules/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── students/
│   │   ├── teachers/
│   │   ├── guardians/
│   │   ├── classes/
│   │   ├── grades/
│   │   ├── attendance/
│   │   ├── activities/
│   │   ├── announcements/
│   │   └── settings/
│   │
│   ├── services/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
│
├── .env.example
├── package.json
└── vite.config.ts

6.2. Separação por perfil

A interface deverá apresentar funcionalidades conforme o perfil e as permissões do usuário.

Exemplos:

* Administrador escolar: gestão geral da instituição.
* Secretaria: matrículas e cadastros.
* Coordenador: acompanhamento pedagógico.
* Professor: turmas, frequência, atividades e notas.
* Aluno: consulta de informações acadêmicas.
* Responsável: acompanhamento dos alunos vinculados.
* Superadministrador NEXVG: administração da plataforma.

O frontend poderá ocultar funcionalidades não autorizadas para melhorar a experiência, mas essa separação será apenas visual.

A autorização definitiva deverá sempre acontecer no backend.

Na etapa inicial do administrador escolar, a sessão registra o vínculo escolar
e o backend revalida usuário, vínculo, papel e escola em cada consulta da
sessão. A troca da senha provisória é exigida antes da liberação do painel.
Após a troca, as sessões anteriores são revogadas e uma nova sessão vinculada
à mesma escola é emitida para acesso direto ao painel. As seções escolares
ainda não integradas permanecem indisponíveis.
Alunos e responsáveis possuem autenticação separada por papel, escola e
conta, com troca obrigatória da senha provisória. Os painéis desses perfis ainda
não exibem dados acadêmicos integrados. Os vínculos autorizados entre aluno e
responsável pertencem à escola e têm RLS forçado.
O RLS permanece uma camada adicional pendente; a autorização no backend não
substitui sua implementação nem os testes de isolamento exigidos.

6.3. Componentes reutilizáveis

Criar componentes compartilhados para:

* Botões.
* Campos de formulário.
* Modais.
* Tabelas.
* Menus.
* Cards.
* Alertas.
* Paginação.
* Indicadores de carregamento.
* Mensagens de erro.
* Navegação.

Evitar duplicação de componentes e estilos.

6.4. Identidade visual por escola

O frontend deverá permitir que cada instituição tenha sua própria identidade visual.

As configurações poderão incluir:

* Logotipo.
* Nome da instituição.
* Cor principal.
* Cor secundária.
* Imagem de destaque.
* Elementos visuais da instituição.

A identidade visual deverá ser carregada conforme o tenant validado pelo backend.

A personalização não deverá exigir uma versão diferente do código para cada escola.

7. BANCO DE DADOS E PERSISTÊNCIA

O banco oficial será PostgreSQL, utilizando Prisma como ORM.

O PostgreSQL será a fonte definitiva das informações do sistema.

Nenhuma informação acadêmica ou administrativa poderá depender exclusivamente do armazenamento local do navegador.

7.1. Regras de persistência

* Dados importantes deverão ser salvos no backend.
* Alterações deverão ser persistidas no banco.
* O frontend deverá consultar a API para obter informações oficiais.
* O sistema deverá tratar erros de gravação e indisponibilidade.
* Operações que exigem consistência deverão utilizar transações.
* Exclusões de dados acadêmicos deverão respeitar regras de negócio, auditoria e retenção.

O localStorage poderá ser utilizado apenas para preferências não sensíveis e conveniências de interface, nunca como fonte oficial dos dados.

7.2. Migrações

Todas as alterações estruturais no banco deverão ser realizadas por meio de migrations versionadas do Prisma.

Não realizar alterações manuais em produção que não estejam documentadas e reproduzíveis.

Antes de aplicar migrations em produção, avaliar impacto, compatibilidade e possibilidade de reversão.

7.3. Integridade dos dados

Utilizar:

* Chaves primárias.
* Chaves estrangeiras.
* Restrições de unicidade.
* Índices.
* Relacionamentos explícitos.
* Validações no backend.

Entidades pertencentes a escolas deverão possuir relacionamentos e restrições que impeçam associações indevidas entre instituições diferentes.

8. AUTENTICAÇÃO E AUTORIZAÇÃO

A plataforma deverá utilizar autenticação centralizada.

O mesmo usuário poderá possuir diferentes vínculos e permissões, inclusive em mais de uma instituição, quando autorizado.

8.1. Estrutura de usuários

A arquitetura deverá considerar:

* User: identidade global da pessoa.
* Membership: vínculo do usuário com uma instituição.
* Role: papel atribuído ao usuário.
* Permission: permissão específica.
* Session: sessão autenticada.

Um usuário poderá ter mais de uma Membership.

Exemplo:

Um professor poderá atuar em duas escolas diferentes, com permissões independentes em cada instituição.

8.2. Sessões

A autenticação deverá utilizar uma estratégia segura de sessão.

Os administradores NEXVG e escolares poderão utilizar nome de usuário único na plataforma, além de manter o e-mail na identidade global. No acesso inicial de desenvolvimento do superadministrador, o nome é normalizado em minúsculas e o provisionamento é realizado por terminal interativo.

Preferencialmente:

* Tokens de acesso com duração curta.
* Renovação segura de sessão.
* Cookies protegidos com HttpOnly, Secure e SameSite, quando aplicável.
* Proteção contra CSRF quando necessária.
* Invalidação de sessões.
* Controle de expiração.

Evitar armazenar tokens de longa duração no localStorage.

8.3. Senhas

As senhas deverão ser armazenadas utilizando algoritmo moderno de hash próprio para senhas, como Argon2id.

Nunca armazenar senhas em texto puro.

Nunca registrar senhas, tokens ou credenciais em logs.

8.4. Controle de permissões

O sistema deverá implementar autorização baseada em papéis e permissões, considerando também o contexto da instituição.

Exemplos:

* Professor só poderá acessar turmas e disciplinas atribuídas.
* Aluno só poderá consultar suas próprias informações.
* Responsável só poderá acessar alunos com vínculo validado.
* Secretaria terá acesso às funções administrativas autorizadas.
* Coordenador terá permissões pedagógicas específicas.
* Administrador escolar terá permissões administrativas dentro da própria instituição.

O Superadministrador NEXVG terá acesso à gestão da plataforma, mas não deverá possuir acesso indiscriminado ao conteúdo acadêmico das escolas.

Acessos excepcionais deverão ser restritos, justificados e auditados.

9. API E COMUNICAÇÃO ENTRE FRONTEND E BACKEND

A comunicação será realizada por API HTTP utilizando REST.

O backend deverá manter uma estrutura organizada de rotas e respostas.

Prefixo inicial:

/api/v1

Exemplos ilustrativos:

POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
GET    /api/v1/schools
GET    /api/v1/students
POST   /api/v1/students
GET    /api/v1/classes
GET    /api/v1/grades
GET    /api/v1/attendance
GET    /api/v1/announcements

Esses endpoints são exemplos iniciais. Os contratos definitivos deverão ser definidos durante a implementação de cada módulo.

9.1. Padrão de respostas

As APIs deverão utilizar códigos HTTP apropriados e respostas padronizadas.

Exemplo de resposta de sucesso:

{
  "success": true,
  "data": {},
  "message": "Operação realizada com sucesso."
}

Exemplo de erro:

{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Os dados enviados são inválidos."
  }
}

Não expor detalhes internos, informações sensíveis ou stack traces ao usuário.

9.2. Validação

Todas as informações recebidas deverão ser validadas no backend.

A validação do frontend será utilizada para melhorar a experiência, mas não substituirá a validação do servidor.

10. SITE INSTITUCIONAL DAS ESCOLAS

Cada escola poderá ter um site institucional próprio, integrado à plataforma.

O primeiro modelo será baseado em templates configuráveis.

Não será desenvolvido inicialmente um construtor de sites totalmente livre.

10.1. Configurações

Cada instituição poderá administrar:

* Nome.
* Logotipo.
* Cores.
* Banner.
* Apresentação.
* Proposta pedagógica.
* Segmentos de ensino.
* Estrutura.
* Galeria.
* Informações de contato.
* Formulário de interesse.
* Link para o portal.

10.2. Separação entre site e portal

O site institucional será público.

O portal será uma área autenticada.

Os dois poderão compartilhar informações de identidade visual e dados institucionais, mas deverão manter responsabilidades e controles de acesso separados.

A estrutura deverá permitir futuramente o uso de domínios personalizados para as escolas, sem exigir uma aplicação independente para cada uma.

11. INFRAESTRUTURA E HOSPEDAGEM

A infraestrutura inicial será organizada da seguinte maneira:

Serviço	Plataforma
Repositório	GitHub
Frontend	Vercel
Backend	Railway
PostgreSQL	Railway
DNS	Cloudflare
Domínio principal	nexvg.com.br

11.1. Endereços planejados

Site institucional da NEXVG:

nexvg.com.br

Aplicação:

app.nexvg.com.br

API:

api.nexvg.com.br

Os endereços são planejados e deverão ser configurados quando a infraestrutura estiver pronta.

11.2. Ambientes

O projeto deverá possuir ambientes separados:

Desenvolvimento

Utilizado durante a programação e testes locais.

Homologação

Utilizado para validar funcionalidades antes de disponibilizá-las aos usuários.

Produção

Ambiente oficial utilizado pelas escolas.

Cada ambiente deverá possuir configurações e credenciais próprias.

Nunca utilizar dados reais de alunos em desenvolvimento ou homologação.

11.3. Variáveis de ambiente

Credenciais e configurações sensíveis deverão ser armazenadas em variáveis de ambiente.

Exemplos:

DATABASE_URL=
JWT_SECRET=
SESSION_SECRET=
FRONTEND_URL=
API_URL=
NODE_ENV=

O arquivo .env não deverá ser enviado ao GitHub.

O projeto deverá possuir .env.example com os nomes das variáveis necessárias, sem credenciais reais.

12. SEGURANÇA E PROTEÇÃO DE DADOS

A plataforma trabalhará com informações de alunos menores de idade. Segurança e privacidade deverão ser princípios fundamentais da arquitetura.

Requisitos obrigatórios:

* Autenticação segura.
* Autorização no backend.
* Isolamento rigoroso entre escolas.
* Hash seguro de senhas.
* Proteção de sessões.
* Validação de entradas.
* Proteção contra SQL Injection.
* Proteção contra XSS e CSRF, conforme aplicável.
* Rate limiting em endpoints sensíveis.
* Auditoria de operações relevantes.
* Backups periódicos.
* Testes de recuperação.
* Controle de acesso administrativo.
* Gestão de retenção e exclusão de dados.
* Monitoramento de erros e incidentes.

12.1. Auditoria

Operações sensíveis deverão ser registradas.

Exemplos:

* Alteração de notas.
* Alteração de frequência.
* Alteração de vínculos entre responsáveis e alunos.
* Alteração de permissões.
* Exclusões de registros.
* Acessos administrativos excepcionais.

O registro deverá identificar, quando aplicável:

* Usuário responsável.
* Instituição.
* Tipo de operação.
* Registro afetado.
* Data e horário.
* Valores anteriores e posteriores, quando necessário.

Evitar armazenar informações pessoais excessivas nos logs.

12.2. LGPD

A arquitetura deverá permitir a implementação dos controles necessários para atender à legislação de proteção de dados.

As responsabilidades da NEXVG e das instituições deverão ser definidas conforme a operação real e os contratos.

O desenvolvimento deverá considerar o melhor interesse de crianças e adolescentes, a minimização de dados e a proteção desde a concepção.

A entrada em produção com dados reais dependerá de revisão profissional dos aspectos legais, contratuais e de segurança.

13. ESCALABILIDADE E DESEMPENHO

O sistema deverá começar com uma infraestrutura simples, mas sem decisões que dificultem o crescimento.

A primeira versão utilizará um monólito modular.

Não implementar microserviços prematuramente.

A arquitetura deverá permitir:

* Aumento de capacidade do backend.
* Otimização de consultas.
* Uso de índices no banco.
* Paginação em listagens.
* Processamento assíncrono de tarefas futuras.
* Cache para informações adequadas.
* Armazenamento externo de arquivos.
* Monitoramento de desempenho.

13.1. Banco de dados

As consultas deverão ser eficientes e sempre considerar o contexto da instituição.

Evitar carregamento desnecessário de grandes volumes de dados.

Criar índices conforme os padrões reais de consulta e os relacionamentos utilizados.

13.2. Arquivos

Documentos, imagens e anexos não deverão ser armazenados diretamente como arquivos dentro do banco de dados.

Quando esse recurso for implementado, utilizar armazenamento de objetos apropriado, com controle de acesso e links protegidos quando necessário.

14. MONITORAMENTO E MANUTENÇÃO

A plataforma deverá possuir mecanismos para identificar problemas técnicos.

Considerar:

* Logs estruturados.
* Registro de erros.
* Monitoramento de disponibilidade.
* Monitoramento de banco de dados.
* Acompanhamento de uso de recursos.
* Alertas de falhas.
* Histórico de deploys.

Informações sensíveis não deverão ser incluídas nos logs.

15. TESTES E QUALIDADE

O projeto deverá possuir testes automatizados desde os primeiros módulos.

Tipos de testes:

Testes unitários: validam funções e regras de negócio isoladamente.

Testes de integração: validam a comunicação entre módulos, backend e banco de dados.

Testes de autorização: verificam se cada perfil pode acessar somente as funcionalidades permitidas.

Testes multi-tenant: verificam o isolamento entre instituições.

Testes de interface: verificam os principais fluxos dos usuários.

15.1. Cenários obrigatórios

* Usuário não autenticado não acessa áreas protegidas.
* Escola Alfa não acessa dados da Escola Beta.
* Professor não acessa turmas sem atribuição.
* Aluno não acessa informações de outros alunos.
* Responsável não acessa alunos sem vínculo validado.
* Usuário sem permissão não executa operações administrativas.
* Alterações acadêmicas relevantes são auditadas.

16. ORGANIZAÇÃO DO REPOSITÓRIO

O projeto deverá utilizar inicialmente um único repositório Git, organizado como monorepo.

Estrutura sugerida:

NEXVG-EDUCACAO/
│
├── docs/
│   ├── 01-PRD.md
│   ├── 02-ARQUITETURA.md
│   ├── 03-MODELO-DE-DADOS.md
│   ├── 04-REGRAS-DE-NEGOCIO.md
│   ├── 05-SEGURANCA-LGPD.md
│   └── 06-ROADMAP.md
│
├── frontend/
│
├── backend/
│
├── AGENTS.md
│
├── README.md
│
└── .gitignore

O frontend e o backend poderão ter seus próprios arquivos de configuração e dependências.

A documentação deverá permanecer dentro do repositório para acompanhar a evolução do produto.

17. PRINCÍPIOS OBRIGATÓRIOS DE DESENVOLVIMENTO

Todo desenvolvimento deverá respeitar os seguintes princípios:

1. PostgreSQL é a fonte oficial dos dados.
2. A aplicação deverá ser multi-tenant desde sua fundação.
3. Nenhuma escola poderá acessar dados de outra instituição.
4. O backend será responsável pelas regras de negócio e autorização.
5. O frontend não poderá ser considerado uma barreira de segurança.
6. O código deverá ser modular e organizado.
7. Funcionalidades deverão ser implementadas por etapas.
8. Evitar duplicação de código.
9. Não criar funcionalidades fora do escopo aprovado sem autorização.
10. Não alterar decisões arquiteturais sem avaliar os impactos.
11. Toda alteração estrutural deverá ser documentada.
12. Testes deverão acompanhar a implementação.
13. Dados reais de alunos não deverão ser utilizados durante o desenvolvimento.
14. A segurança deverá ser considerada em todas as etapas, não apenas no final.

18. DECISÕES ARQUITETURAIS IMPORTANTES

As seguintes decisões ficam estabelecidas como referência inicial:

Decisão	Definição
Modelo do produto	SaaS Multi-Tenant
Aplicação	Centralizada
Arquitetura	Monólito modular
Frontend	React + Vite + TypeScript
Backend	Node.js + Express + TypeScript
Banco	PostgreSQL
ORM	Prisma
Hospedagem frontend	Vercel
Hospedagem backend	Railway
DNS	Cloudflare
Organização	Monorepo
Identificação escolar	Tenant validado no backend
Segurança	Autorização contextual + isolamento de dados
Sites	Templates configuráveis
Persistência	PostgreSQL como fonte da verdade

19. PONTOS QUE DEVERÃO SER DETALHADOS EM DOCUMENTOS FUTUROS

Este documento define a arquitetura geral. Os detalhes abaixo serão aprofundados em documentos específicos:

* Modelo completo das entidades e relacionamentos.
* Regras de negócio de cada módulo.
* Matriz de permissões.
* Regras de matrícula e movimentação de alunos.
* Regras de avaliação e cálculo de notas.
* Regras de frequência.
* Políticas de retenção e exclusão.
* Plano de segurança e LGPD.
* Estratégia de cobrança e assinatura.
* Plano de testes e lançamento.

20. DIRETRIZ FINAL

O NEXVG Educação deverá ser construído como um produto tecnológico próprio da NEXVG, com arquitetura centralizada, segura, modular e escalável.

O objetivo não é desenvolver um sistema independente para cada escola, mas uma plataforma única capaz de atender diferentes instituições, mantendo a identidade, os usuários e os dados de cada uma devidamente isolados.

A prioridade será construir uma fundação técnica confiável antes de avançar para funcionalidades complexas.

A arquitetura deverá permitir começar pequeno, validar o produto com as primeiras escolas e crescer progressivamente sem precisar reconstruir o sistema do zero.