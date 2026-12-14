06. ROADMAP DE DESENVOLVIMENTO — NEXVG EDUCAÇÃO

1. OBJETIVO

Este documento define o planejamento de desenvolvimento do NEXVG Educação.

O objetivo é organizar a construção da plataforma em etapas progressivas, respeitando as dependências técnicas e funcionais.

O desenvolvimento deverá acontecer por módulos, com validação antes de avançar para a próxima etapa.

A prioridade não é desenvolver muitas funcionalidades rapidamente, mas construir uma plataforma confiável, segura, organizada e preparada para crescer.

⸻

2. PRINCÍPIOS DO DESENVOLVIMENTO

O projeto seguirá os seguintes princípios:

1. Desenvolver uma etapa por vez.
2. Não iniciar módulos que dependam de estruturas ainda não implementadas.
3. Priorizar arquitetura, segurança e isolamento multi-tenant.
4. Validar cada funcionalidade antes de avançar.
5. Manter o banco de dados como fonte oficial das informações.
6. Criar testes desde os primeiros módulos.
7. Evitar funcionalidades fora do escopo do MVP.
8. Atualizar a documentação quando decisões forem alteradas.
9. Não utilizar dados reais de alunos durante o desenvolvimento.
10. Não considerar uma funcionalidade pronta apenas porque funciona visualmente.

⸻

3. VISÃO GERAL DAS FASES

O desenvolvimento será dividido em 12 fases:

Fase	Nome	Prioridade
01	Preparação do projeto	Crítica
02	Fundação técnica e infraestrutura	Crítica
03	Banco de dados e multi-tenant	Crítica
04	Autenticação e autorização	Crítica
05	Administração NEXVG	Alta
06	Administração escolar	Alta
07	Estrutura acadêmica e matrículas	Alta
08	Módulo do professor	Alta
09	Portal do aluno e responsável	Alta
10	Comunicação e calendário	Média
11	Site institucional	Média
12	Testes, preparação e lançamento	Crítica

As fases poderão ser divididas em tarefas menores.

A ordem poderá ser ajustada somente quando existir justificativa técnica ou funcional documentada.

⸻

4. FASE 01 — PREPARAÇÃO DO PROJETO

Objetivo

Preparar o ambiente de desenvolvimento e organizar a documentação antes de iniciar a implementação.

Atividades

* Criar o repositório GitHub.
* Criar a pasta principal do projeto.
* Organizar a pasta docs.
* Criar os documentos estruturais.
* Criar o arquivo AGENTS.md.
* Criar o README.md.
* Configurar o ambiente local.
* Definir a estrutura inicial de pastas.
* Definir convenções de código e nomenclatura.

Resultado esperado

Um projeto organizado, documentado e preparado para receber a arquitetura técnica.

Critérios de conclusão

* Todos os documentos estruturais estão salvos.
* O repositório está funcionando.
* O agente de programação possui instruções permanentes.
* O ambiente local está preparado.
* Não existem decisões arquiteturais fundamentais pendentes sem registro.

⸻

5. FASE 02 — FUNDAÇÃO TÉCNICA E INFRAESTRUTURA

Objetivo

Criar a estrutura técnica inicial da aplicação.

Tecnologias previstas

* React.
* Vite.
* TypeScript.
* Tailwind CSS.
* Node.js.
* Express.
* PostgreSQL.
* Prisma.
* GitHub.
* Vercel.
* Railway.
* Cloudflare.

Atividades

* Criar o frontend.
* Criar o backend.
* Configurar TypeScript.
* Configurar o Prisma.
* Conectar o backend ao PostgreSQL.
* Configurar variáveis de ambiente.
* Separar configurações de desenvolvimento e produção.
* Configurar comunicação entre frontend e backend.
* Criar uma rota de verificação de saúde da API.
* Configurar tratamento centralizado de erros.
* Organizar a estrutura modular do backend.

Resultado esperado

Frontend e backend funcionando, conectados ao banco de dados e preparados para receber os primeiros módulos.

Critérios de conclusão

* Frontend inicia corretamente.
* Backend inicia corretamente.
* Conexão com PostgreSQL funciona.
* Prisma consegue executar operações de teste.
* Variáveis de ambiente estão configuradas.
* Segredos não estão expostos no repositório.
* A API responde corretamente à verificação de saúde.

⸻

6. FASE 03 — BANCO DE DADOS E MULTI-TENANT

Objetivo

Construir a base de dados e implementar o isolamento entre instituições.

Esta é uma das fases mais importantes de todo o projeto.

Atividades

* Criar o schema inicial do Prisma.
* Implementar a entidade School.
* Implementar Users e Memberships.
* Implementar papéis e permissões.
* Implementar as entidades fundamentais.
* Definir relacionamentos.
* Configurar chaves estrangeiras.
* Criar índices necessários.
* Definir estratégia de migrações.
* Implementar identificação segura da instituição.
* Avaliar e configurar PostgreSQL RLS.
* Criar contexto de instituição no backend.
* Implementar testes de isolamento.

Testes obrigatórios

Criar pelo menos duas escolas fictícias:

* Colégio Alfa.
* Colégio Beta.

Verificar se usuários do Colégio Alfa conseguem acessar informações do Colégio Beta.

O resultado esperado é sempre a negação do acesso.

Resultado esperado

Banco de dados estruturado, relacionamentos consistentes e isolamento entre escolas validado.

Critérios de conclusão

* Entidades fundamentais implementadas.
* Migrações funcionando.
* Relacionamentos validados.
* Contexto institucional funcionando.
* Consultas respeitam a instituição.
* Testes de isolamento aprovados.
* Não existem falhas críticas de acesso entre escolas.

⸻

7. FASE 04 — AUTENTICAÇÃO E AUTORIZAÇÃO

Objetivo

Construir o sistema de acesso e controle de permissões.

Atividades

* Implementar login.
* Implementar logout.
* Implementar hash seguro de senhas.
* Implementar recuperação de senha.
* Implementar sessões protegidas.
* Implementar renovação e revogação de sessões, quando aplicável.
* Implementar middleware de autenticação.
* Implementar middleware de autorização.
* Implementar seleção de instituição.
* Implementar validação de Membership.
* Implementar proteção das rotas.
* Implementar testes de permissões.

Perfis iniciais

* Superadministrador NEXVG.
* Administrador escolar.
* Secretaria.
* Coordenador.
* Professor.
* Aluno.
* Responsável.

Resultado esperado

Usuários conseguem entrar no sistema e acessar somente os recursos autorizados.

Critérios de conclusão

* Login funciona.
* Logout invalida a sessão.
* Recuperação de senha funciona com segurança.
* Rotas protegidas validam autenticação.
* Permissões são verificadas no backend.
* Usuários não conseguem acessar outras instituições.
* Testes de autorização aprovados.

⸻

8. FASE 05 — ADMINISTRAÇÃO NEXVG

Objetivo

Construir o painel central de administração da plataforma.

Funcionalidades

* Dashboard administrativo.
* Cadastro de instituições.
* Edição de instituições.
* Ativação e suspensão de escolas.
* Consulta de usuários por instituição.
* Cadastro e gerenciamento de planos.
* Gerenciamento de assinaturas.
* Controle de limites contratados.
* Indicadores gerais da plataforma.

Regras

O painel NEXVG deverá priorizar informações administrativas e operacionais.

O acesso a dados acadêmicos individuais deverá ser restrito e auditado quando excepcionalmente necessário.

Resultado esperado

A NEXVG consegue administrar as instituições que utilizam a plataforma.

Critérios de conclusão

* Cadastro de escolas funciona.
* Escolas podem ser ativadas e suspensas.
* Planos podem ser configurados.
* Assinaturas podem ser associadas.
* Limites são registrados.
* Operações administrativas importantes geram auditoria.

⸻

9. FASE 06 — ADMINISTRAÇÃO ESCOLAR

Objetivo

Construir o ambiente de gestão de cada instituição.

Funcionalidades

* Dashboard escolar.
* Configurações da instituição.
* Cadastro de usuários.
* Gerenciamento de professores.
* Cadastro de alunos.
* Cadastro de responsáveis.
* Gerenciamento de vínculos.
* Convites e ativação de usuários.
* Configuração de identidade visual.

Resultado esperado

Cada escola consegue administrar seus usuários e informações institucionais.

Critérios de conclusão

* Administrador escolar acessa somente sua instituição.
* Cadastros funcionam.
* Vínculos são validados.
* Convites possuem validade e controle de utilização.
* Permissões são respeitadas.
* Dados são persistidos no PostgreSQL.

⸻

10. FASE 07 — ESTRUTURA ACADÊMICA E MATRÍCULAS

Objetivo

Construir a estrutura acadêmica que dará suporte às demais funcionalidades.

Funcionalidades

* Cadastro de anos letivos.
* Cadastro de etapas e séries.
* Cadastro de turmas.
* Cadastro de disciplinas.
* Associação de professores.
* Associação de disciplinas às turmas.
* Matrículas.
* Rematrículas.
* Transferências.
* Encerramento de matrículas.
* Períodos avaliativos.

Resultado esperado

A escola consegue estruturar seu ambiente acadêmico e organizar os alunos por ano letivo, série e turma.

Critérios de conclusão

* Anos letivos podem ser cadastrados.
* Séries e turmas podem ser configuradas.
* Disciplinas podem ser associadas.
* Professores podem ser atribuídos.
* Matrículas são registradas corretamente.
* Histórico anterior é preservado.
* Regras de integridade são respeitadas.

⸻

11. FASE 08 — MÓDULO DO PROFESSOR

Objetivo

Permitir que professores executem suas atividades pedagógicas dentro da plataforma.

Funcionalidades

* Dashboard do professor.
* Consulta de turmas atribuídas.
* Consulta de alunos.
* Consulta de disciplinas.
* Registro de frequência.
* Criação de atividades.
* Registro de notas.
* Consulta de desempenho.
* Histórico de alterações acadêmicas.

Resultado esperado

O professor consegue gerenciar suas atividades acadêmicas dentro das turmas autorizadas.

Critérios de conclusão

* Professor visualiza somente turmas atribuídas.
* Frequência pode ser registrada.
* Atividades podem ser criadas.
* Notas podem ser registradas.
* Alterações são auditadas.
* Dados ficam disponíveis para consulta conforme as permissões.

⸻

12. FASE 09 — PORTAL DO ALUNO E RESPONSÁVEL

Objetivo

Disponibilizar as informações acadêmicas para alunos e responsáveis.

Portal do aluno

Funcionalidades:

* Dashboard.
* Consulta de notas.
* Consulta de frequência.
* Consulta de atividades.
* Prazos de entrega.
* Comunicados.
* Calendário escolar.

Portal do responsável

Funcionalidades:

* Dashboard.
* Lista de alunos vinculados.
* Alternância entre filhos.
* Consulta de notas.
* Consulta de frequência.
* Consulta de atividades.
* Comunicados.
* Calendário escolar.

Resultado esperado

Alunos e responsáveis conseguem acompanhar as informações acadêmicas autorizadas.

Critérios de conclusão

* Aluno visualiza somente seus próprios dados.
* Responsável visualiza somente alunos vinculados.
* Alternância entre filhos funciona.
* Informações são atualizadas a partir do banco de dados.
* Não existem falhas de autorização.

⸻

13. FASE 10 — COMUNICAÇÃO E CALENDÁRIO

Objetivo

Construir os recursos de comunicação institucional.

Funcionalidades

* Criação de comunicados.
* Destinatários por perfil.
* Destinatários por turma.
* Comunicados para toda a escola.
* Histórico de publicações.
* Calendário escolar.
* Eventos institucionais.
* Datas importantes.

Resultado esperado

A instituição consegue divulgar informações e organizar seu calendário.

Critérios de conclusão

* Comunicados podem ser publicados.
* Destinatários são respeitados.
* Usuários visualizam somente informações autorizadas.
* Eventos aparecem conforme o público definido.
* Histórico é preservado.

⸻

14. FASE 11 — SITE INSTITUCIONAL

Objetivo

Permitir que cada escola possua uma apresentação institucional vinculada à plataforma.

Funcionalidades

* Template institucional.
* Configuração de logo.
* Configuração de cores.
* Banner principal.
* Apresentação da escola.
* Proposta pedagógica.
* Etapas de ensino.
* Estrutura.
* Galeria.
* Contatos.
* Formulário de interesse.
* Botão de acesso ao portal.

Estratégia

O MVP deverá utilizar modelos configuráveis.

Não será desenvolvido um construtor totalmente livre de páginas nesta fase.

Resultado esperado

Cada instituição consegue apresentar sua identidade e informações na internet.

Critérios de conclusão

* Cada escola possui seu próprio conteúdo.
* Personalização visual funciona.
* Conteúdo não se mistura entre instituições.
* Site é responsivo.
* Links para o portal funcionam.
* Formulários respeitam as regras de proteção de dados.

⸻

15. FASE 12 — TESTES, PREPARAÇÃO E LANÇAMENTO

Objetivo

Validar a plataforma antes da utilização por instituições reais.

Atividades

* Revisar os módulos implementados.
* Executar testes automatizados.
* Executar testes de integração.
* Executar testes de isolamento.
* Executar testes de permissões.
* Revisar segurança da API.
* Revisar autenticação.
* Testar recuperação de backups.
* Testar responsividade.
* Avaliar desempenho.
* Configurar monitoramento.
* Configurar ambiente de produção.
* Revisar documentação.
* Preparar onboarding da primeira escola.

Testes com instituições fictícias

Utilizar pelo menos duas escolas de teste com:

* Administradores.
* Professores.
* Alunos.
* Responsáveis.
* Turmas.
* Disciplinas.
* Matrículas.
* Notas.
* Frequência.
* Atividades.

Nenhum dado real de aluno deverá ser utilizado sem avaliação e autorização adequadas.

Resultado esperado

Uma versão estável, validada e preparada para iniciar uma implantação controlada.

Critérios de conclusão

* Fluxos principais funcionam.
* Testes críticos aprovados.
* Isolamento entre escolas validado.
* Permissões revisadas.
* Backups e recuperação testados.
* Monitoramento configurado.
* Ambiente de produção protegido.
* Pendências críticas resolvidas.
* Primeira instituição pode ser implantada de forma controlada.

⸻

16. ESTRATÉGIA DE ENTREGA DO MVP

O MVP deverá ser disponibilizado inicialmente para uma pequena quantidade de instituições.

A implantação deverá ocorrer de forma controlada.

Etapa inicial

* Cadastrar a primeira escola.
* Configurar identidade visual.
* Cadastrar usuários.
* Cadastrar estrutura acadêmica.
* Realizar matrículas de teste.
* Validar o fluxo do professor.
* Validar o portal do aluno.
* Validar o portal do responsável.

Validação operacional

Durante a utilização inicial, acompanhar:

* Facilidade de utilização.
* Erros de funcionamento.
* Desempenho.
* Necessidades de treinamento.
* Dificuldades dos usuários.
* Integridade dos dados.
* Necessidades de suporte.

Expansão

Novas escolas deverão ser incorporadas somente após a validação dos fluxos principais e da capacidade operacional da plataforma.

⸻

17. FUNCIONALIDADES FORA DO MVP

Não deverão ser desenvolvidas durante as primeiras fases, salvo aprovação específica:

* Aplicativo nativo Android.
* Aplicativo nativo iOS.
* Gestão financeira escolar.
* Cobrança de mensalidades.
* Boletos.
* Integração bancária.
* Provas online avançadas.
* Inteligência artificial pedagógica.
* Reconhecimento facial.
* Transporte escolar.
* Chat interno completo.
* Construtor de sites totalmente livre.

Essas funcionalidades poderão ser consideradas em versões futuras.

⸻

18. CONTROLE DE ESCOPO

O agente de programação deverá trabalhar somente na fase e tarefa solicitadas.

Antes de implementar uma funcionalidade, deverá:

1. Consultar o PRD.
2. Consultar a arquitetura.
3. Consultar o modelo de dados.
4. Consultar as regras de negócio.
5. Consultar as regras de segurança.
6. Verificar a fase atual do roadmap.
7. Identificar dependências.
8. Apresentar dúvidas importantes antes de tomar decisões definitivas.

Não deverá implementar módulos futuros apenas porque parecem simples ou convenientes.

⸻

19. CRITÉRIOS PARA AVANÇAR ENTRE FASES

Uma fase somente poderá ser considerada concluída quando:

* As funcionalidades previstas estiverem implementadas.
* Os critérios de aceitação forem atendidos.
* Os testes relevantes estiverem aprovados.
* Não existirem falhas críticas conhecidas.
* A documentação estiver atualizada.
* As alterações estiverem versionadas no Git.

O desenvolvimento não deverá avançar ignorando problemas estruturais ou de segurança.

⸻

20. ACOMPANHAMENTO DO PROJETO

O status de cada fase deverá ser acompanhado utilizando:

* Não iniciada.
* Em andamento.
* Em validação.
* Concluída.
* Bloqueada.

O README ou outro documento de acompanhamento poderá apresentar o progresso geral.

Cada tarefa deverá possuir escopo claro e resultado verificável.

⸻

21. EVOLUÇÃO FUTURA

Após a implantação e validação do MVP, poderão ser avaliadas novas funcionalidades.

Possíveis evoluções:

* Gestão financeira escolar.
* Mensalidades e cobranças.
* Integração com WhatsApp.
* Aplicativos móveis.
* Notificações push.
* Relatórios gerenciais avançados.
* Análises de desempenho.
* Integrações com sistemas externos.
* Recursos de inteligência artificial.

A evolução deverá ser orientada pelas necessidades das escolas e pela sustentabilidade comercial da plataforma.

⸻

22. DIRETRIZ FINAL

O NEXVG Educação será desenvolvido de forma progressiva, modular e controlada.

Cada fase deverá construir uma base para a próxima.

A prioridade será garantir:

* Segurança.
* Isolamento entre instituições.
* Integridade acadêmica.
* Facilidade de utilização.
* Organização técnica.
* Manutenibilidade.
* Escalabilidade.
* Sustentabilidade comercial.

O objetivo é construir um produto SaaS próprio da NEXVG, capaz de atender múltiplas instituições com segurança, consistência e possibilidade de crescimento.