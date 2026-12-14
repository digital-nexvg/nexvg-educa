PRD — NEXVG EDUCAÇÃO

Product Requirements Document

Produto: NEXVG Educação
Empresa responsável: NEXVG | Digital Solutions
Versão: 1.0
Status: Em planejamento
Data: Novembro de 2026
Modelo de negócio: SaaS (Software as a Service)
Arquitetura: Multi-Tenant

⸻

1. VISÃO GERAL DO PRODUTO

1.1. Apresentação

O NEXVG Educação é uma plataforma digital de gestão escolar desenvolvida pela NEXVG, destinada inicialmente a escolas particulares de ensino fundamental e médio.

O sistema terá como objetivo centralizar a gestão acadêmica e facilitar a comunicação entre instituições de ensino, professores, alunos e responsáveis.

A plataforma será comercializada por assinatura, permitindo que diferentes escolas utilizem o mesmo sistema, cada uma com seu próprio ambiente, usuários, informações e identidade visual.

O produto será desenvolvido no modelo SaaS Multi-Tenant, utilizando uma aplicação centralizada e uma infraestrutura compartilhada, com isolamento rigoroso dos dados de cada instituição.

1.2. Problema que o produto pretende resolver

Muitas escolas particulares de pequeno e médio porte precisam administrar informações acadêmicas e manter a comunicação com alunos e responsáveis, mas nem sempre possuem acesso a ferramentas modernas, acessíveis e fáceis de utilizar.

Entre os problemas que o produto pretende solucionar estão:

* Informações escolares espalhadas em diferentes ferramentas.
* Controle manual de notas e frequência.
* Dificuldade de comunicação com responsáveis.
* Falta de centralização das atividades escolares.
* Dificuldade de acompanhamento do desempenho dos alunos.
* Processos administrativos pouco organizados.
* Ausência de um ambiente digital institucional integrado.

1.3. Proposta de valor

Oferecer uma plataforma moderna, acessível e integrada que permita às escolas administrar suas atividades acadêmicas e disponibilizar informações escolares em ambientes digitais específicos para cada perfil de usuário.

O produto deverá priorizar:

* Facilidade de utilização.
* Organização das informações.
* Segurança dos dados.
* Comunicação eficiente.
* Interface moderna e responsiva.
* Personalização por instituição.
* Implantação simplificada.
* Custo compatível com escolas de pequeno e médio porte.

⸻

2. OBJETIVOS DO PRODUTO

2.1. Objetivo principal

Construir uma plataforma SaaS de gestão escolar que possa ser comercializada para diversas instituições de ensino sem exigir o desenvolvimento de um sistema independente para cada cliente.

2.2. Objetivos específicos

1. Permitir que escolas administrem seus dados acadêmicos.
2. Facilitar o gerenciamento de alunos, professores, turmas e disciplinas.
3. Permitir o lançamento e acompanhamento de notas.
4. Disponibilizar controle de frequência.
5. Centralizar atividades e comunicados.
6. Oferecer um portal individual para alunos.
7. Oferecer um portal para responsáveis.
8. Permitir personalização visual por escola.
9. Integrar o sistema aos sites institucionais das escolas.
10. Permitir que a NEXVG administre todas as instituições contratantes.
11. Criar uma estrutura preparada para crescimento e entrada de novas escolas.

2.3. Indicadores de sucesso

O produto deverá permitir acompanhar:

* Quantidade de escolas cadastradas.
* Quantidade de escolas ativas.
* Quantidade de alunos cadastrados.
* Quantidade de usuários ativos.
* Frequência de utilização dos diferentes perfis.
* Quantidade de atividades publicadas.
* Quantidade de avaliações e registros acadêmicos.
* Disponibilidade da plataforma.
* Ocorrências de suporte.
* Situação das assinaturas.

⸻

3. PÚBLICO-ALVO

3.1. Público inicial

Escolas particulares de ensino fundamental e médio, especialmente instituições de pequeno e médio porte.

3.2. Usuários da plataforma

A plataforma deverá atender seis categorias principais:

1. Superadministrador NEXVG.
2. Administrador escolar.
3. Secretaria escolar.
4. Coordenador pedagógico.
5. Professor.
6. Aluno.
7. Responsável.

Os perfis deverão possuir permissões específicas e independentes.

Um usuário poderá possuir mais de um vínculo ou função, desde que devidamente autorizado.

⸻

4. MODELO DE NEGÓCIO

4.1. Modelo SaaS

O NEXVG Educação será comercializado por meio de assinaturas.

Cada escola contratante terá direito de utilização da plataforma conforme o plano contratado.

A contratação poderá incluir:

* Acesso à plataforma.
* Configuração inicial da instituição.
* Personalização visual.
* Cadastro e configuração de usuários.
* Suporte técnico.
* Atualizações do sistema.

4.2. Estrutura comercial futura

A plataforma deverá permitir a criação de diferentes planos comerciais.

Exemplos de critérios para diferenciação:

* Quantidade de alunos.
* Quantidade de professores.
* Funcionalidades disponíveis.
* Capacidade de armazenamento.
* Serviços adicionais.
* Nível de suporte.

Os valores e limites comerciais ainda serão definidos.

4.3. Propriedade do produto

O código-fonte, a arquitetura, a infraestrutura e a propriedade intelectual do NEXVG Educação permanecerão sob controle da NEXVG, respeitados os direitos de terceiros sobre componentes e bibliotecas utilizados.

As escolas contratantes terão direito de utilização do sistema conforme contrato.

⸻

5. ARQUITETURA FUNCIONAL DO PRODUTO

A plataforma será dividida em cinco ambientes principais.

5.1. Painel administrativo NEXVG

Ambiente exclusivo da equipe autorizada da NEXVG.

Funcionalidades previstas:

* Cadastro de instituições.
* Edição dos dados institucionais.
* Ativação e desativação de escolas.
* Gerenciamento de planos.
* Controle de assinaturas.
* Acompanhamento da quantidade de usuários.
* Acompanhamento da quantidade de alunos.
* Visualização de indicadores gerais.
* Gerenciamento de limites contratados.
* Administração de configurações globais.
* Gestão de solicitações de suporte.

O painel global não deverá permitir acesso indiscriminado aos dados acadêmicos das instituições.

Qualquer acesso excepcional deverá possuir autorização, justificativa e registro de auditoria.

5.2. Painel administrativo escolar

Ambiente destinado à administração de cada instituição.

Funcionalidades:

Dashboard

* Total de alunos.
* Total de professores.
* Total de turmas.
* Resumo de frequência.
* Comunicados recentes.
* Atividades recentes.
* Indicadores acadêmicos.

Gestão de alunos

* Cadastro de alunos.
* Edição de informações.
* Consulta de dados.
* Matrícula.
* Vinculação com responsáveis.
* Vinculação com turmas.
* Histórico acadêmico.

Gestão de responsáveis

* Cadastro de responsáveis.
* Informações de contato.
* Associação com alunos.
* Consulta de vínculos.
* Situação do acesso ao portal.

Gestão de professores

* Cadastro de professores.
* Informações profissionais.
* Associação com disciplinas.
* Associação com turmas.
* Controle de acesso.

Gestão de turmas

* Criação de turmas.
* Identificação da série.
* Identificação do período.
* Associação de alunos.
* Associação de professores.
* Associação de disciplinas.

Gestão de disciplinas

* Cadastro de disciplinas.
* Associação com turmas.
* Associação com professores.

Gestão do calendário acadêmico

* Cadastro do ano letivo.
* Configuração dos períodos escolares.
* Cadastro de datas importantes.
* Organização do calendário.

Gestão de comunicados

* Criação de comunicados.
* Edição e publicação.
* Definição do público destinatário.
* Consulta dos comunicados publicados.

5.3. Painel do professor

O professor terá acesso somente às turmas e disciplinas às quais estiver vinculado.

Funcionalidades:

* Visualizar turmas atribuídas.
* Consultar alunos.
* Consultar disciplinas.
* Registrar frequência.
* Criar atividades.
* Publicar atividades.
* Definir prazos.
* Lançar notas.
* Consultar desempenho dos alunos.
* Consultar comunicados da escola.

O professor não poderá consultar ou alterar informações de turmas e disciplinas sem autorização.

5.4. Portal do aluno

Ambiente individual destinado aos estudantes.

Funcionalidades:

Dashboard

* Informações gerais.
* Atividades recentes.
* Comunicados.
* Próximos prazos.

Notas

* Consulta das notas.
* Consulta por disciplina.
* Consulta por período avaliativo.
* Consulta de resultados acadêmicos.

Frequência

* Consulta de presença.
* Consulta de faltas.
* Histórico de frequência.

Atividades

* Visualização das atividades.
* Descrição das atividades.
* Data de publicação.
* Prazo de entrega.
* Materiais anexados.
* Envio de respostas ou arquivos, quando habilitado.

Comunicação

* Comunicados escolares.
* Calendário.
* Informações importantes.

5.5. Portal dos responsáveis

Ambiente destinado aos responsáveis vinculados aos alunos.

Funcionalidades:

* Visualização dos alunos vinculados.
* Alternância entre estudantes.
* Consulta de notas.
* Consulta de frequência.
* Consulta de atividades.
* Consulta de comunicados.
* Consulta do calendário escolar.
* Acompanhamento do desempenho acadêmico.

Um responsável poderá possuir vínculo com mais de um aluno na mesma instituição.

A plataforma deverá validar os vínculos antes de disponibilizar informações acadêmicas.

⸻

6. SITE INSTITUCIONAL DAS ESCOLAS

O NEXVG Educação deverá permitir a criação de sites institucionais configuráveis para as escolas contratantes.

A proposta inicial será utilizar um modelo centralizado de site, com conteúdo e identidade visual individualizados.

6.1. Funcionalidades

* Logotipo da instituição.
* Cores institucionais.
* Banner principal.
* Apresentação da escola.
* História e proposta pedagógica.
* Segmentos de ensino.
* Estrutura institucional.
* Galeria de imagens.
* Informações de contato.
* Formulário de contato.
* Solicitação de informações sobre matrículas.
* Botão de acesso ao portal escolar.

6.2. Administração

A escola deverá conseguir atualizar as principais informações institucionais por meio do painel administrativo, respeitando os campos e componentes disponibilizados pelo modelo.

A criação de um construtor de sites totalmente livre não faz parte do MVP.

6.3. Integração

O site institucional deverá direcionar o usuário para a plataforma central do NEXVG Educação.

O domínio principal do sistema será:

app.nexvg.com.br

Cada escola terá uma identificação própria dentro da aplicação.

Exemplos ilustrativos:

app.nexvg.com.br/colegio-alfa

app.nexvg.com.br/colegio-beta

O endereço individual será utilizado para identificar a instituição, mas não substituirá os mecanismos de autenticação e autorização.

⸻

7. ARQUITETURA MULTI-TENANT

7.1. Conceito

O sistema deverá funcionar com uma única aplicação centralizada, atendendo diversas instituições de ensino.

Cada instituição terá um ambiente independente, mesmo utilizando a mesma infraestrutura.

7.2. Identificação das instituições

Cada escola deverá possuir um identificador exclusivo denominado school_id.

Esse identificador será utilizado para relacionar os registros da instituição.

Exemplos:

* Escola A: school_id = 001.
* Escola B: school_id = 002.
* Escola C: school_id = 003.

7.3. Regras obrigatórias

1. Toda informação pertencente a uma instituição deverá possuir vínculo com seu school_id.
2. O backend deverá validar a instituição em todas as operações protegidas.
3. O usuário não poderá escolher livremente o school_id de uma operação para acessar outra instituição.
4. A identificação da escola deverá ser validada com a sessão autenticada.
5. O banco de dados deverá possuir mecanismos adicionais de isolamento.
6. Consultas, alterações e exclusões deverão respeitar os limites da instituição.
7. O sistema deverá impedir acesso cruzado entre escolas.
8. A administração global deverá possuir permissões específicas.
9. Os registros de auditoria deverão identificar a instituição relacionada.

7.4. Estrutura compartilhada

O sistema utilizará inicialmente:

* Uma aplicação frontend.
* Um backend central.
* Uma API centralizada.
* Um banco PostgreSQL compartilhado.
* Uma estrutura de dados multi-tenant.

A arquitetura deverá permitir futuras evoluções sem exigir reconstrução completa do produto.

⸻

8. SISTEMA DE USUÁRIOS E PERMISSÕES

8.1. Usuários

A plataforma deverá possuir um sistema centralizado de autenticação.

Cada usuário terá:

* Identificador único.
* Nome.
* E-mail ou identificador de acesso.
* Credenciais protegidas.
* Situação da conta.
* Data de criação.
* Data de atualização.

Os dados acadêmicos e os dados de autenticação deverão possuir responsabilidades separadas.

8.2. Vínculos

Um usuário poderá possuir vínculos com uma ou mais instituições, conforme as regras de contratação e autorização.

Os vínculos deverão definir:

* Instituição.
* Perfil.
* Permissões.
* Situação do acesso.

8.3. Perfis

Superadministrador NEXVG

Acesso administrativo global.

Administrador escolar

Gerenciamento da instituição.

Secretaria

Operações administrativas e cadastrais autorizadas.

Coordenador

Acompanhamento pedagógico e acadêmico.

Professor

Acesso às turmas e disciplinas atribuídas.

Aluno

Acesso às próprias informações.

Responsável

Acesso às informações dos estudantes vinculados.

8.4. Regras de autorização

O controle de acesso deverá ser aplicado no backend.

A interface poderá ocultar funcionalidades não autorizadas, mas isso não será considerado mecanismo suficiente de segurança.

A autorização deverá considerar:

* Perfil do usuário.
* Instituição.
* Recurso solicitado.
* Relação com o recurso.
* Permissões específicas.
* Situação da conta.

⸻

9. MÓDULOS ACADÊMICOS

9.1. Ano letivo

Cada instituição poderá configurar seu próprio ano letivo.

O sistema deverá permitir:

* Criação do ano.
* Definição de início e término.
* Configuração de períodos avaliativos.
* Associação de turmas.
* Consulta de anos anteriores.

9.2. Turmas e disciplinas

As turmas deverão estar vinculadas a uma instituição e a um ano letivo.

As disciplinas deverão ser associadas às turmas.

Os professores deverão receber atribuições específicas.

9.3. Matrículas

O sistema deverá permitir cadastrar alunos e vinculá-los a turmas.

As matrículas deverão possuir situação própria.

Cada aluno deverá ter no máximo uma matrícula por instituição e ano letivo. A troca de turma no mesmo ano deverá preservar a matrícula e registrar separadamente os vínculos de turma, com suas datas.

O sistema deverá preservar o histórico de vínculos acadêmicos e o contexto de notas e frequência, evitando a perda de informações após transferências ou mudanças de ano.

9.4. Avaliações e notas

O sistema deverá permitir:

* Cadastro de avaliações.
* Definição de disciplina.
* Definição de turma.
* Definição do período avaliativo.
* Lançamento de notas.
* Consulta de resultados.
* Alterações controladas.

As regras de cálculo de médias ainda deverão ser definidas e configuradas por instituição.

O sistema não deverá presumir que todas as escolas utilizam o mesmo modelo de avaliação.

9.5. Frequência

O professor poderá registrar presença e ausência dos alunos nas aulas.

O sistema deverá permitir:

* Registro por data.
* Registro por turma.
* Registro por disciplina, quando aplicável.
* Consulta individual.
* Histórico de frequência.
* Correção de registros autorizada.

9.6. Atividades

O professor poderá criar atividades destinadas a uma turma ou grupo autorizado.

Cada atividade poderá possuir:

* Título.
* Descrição.
* Disciplina.
* Turma.
* Data de publicação.
* Prazo.
* Anexos.
* Situação.

Quando habilitada a entrega online, o aluno poderá enviar respostas ou arquivos.

O professor poderá consultar as entregas.

9.7. Boletins

O sistema deverá disponibilizar um boletim acadêmico básico.

O boletim deverá apresentar:

* Identificação da escola.
* Identificação do aluno.
* Ano letivo.
* Turma.
* Disciplinas.
* Resultados por período.
* Resultado final, quando disponível.
* Informações de frequência.

A geração de boletins deverá respeitar as regras acadêmicas configuradas pela instituição.

⸻

10. COMUNICAÇÃO ESCOLAR

O sistema deverá possuir um módulo centralizado de comunicados.

Funcionalidades:

* Criar comunicado.
* Definir título e descrição.
* Selecionar público destinatário.
* Publicar.
* Consultar histórico.
* Controlar situação de publicação.

Os destinatários poderão incluir:

* Toda a instituição.
* Professores.
* Alunos.
* Responsáveis.
* Turmas específicas.

O sistema deverá permitir evoluções futuras para notificações por e-mail, WhatsApp e notificações push.

Essas integrações não serão obrigatórias no primeiro lançamento.

⸻

11. PAINEL COMERCIAL E ASSINATURAS

A NEXVG deverá possuir uma estrutura administrativa para controlar as instituições contratantes.

11.1. Cadastro de escolas

Cada escola deverá possuir:

* Nome institucional.
* Nome comercial.
* CNPJ, quando aplicável.
* Endereço.
* Contato.
* Responsável administrativo.
* Plano contratado.
* Data de contratação.
* Situação da assinatura.

11.2. Planos

A estrutura deverá permitir configurar:

* Nome do plano.
* Valor.
* Limite de alunos.
* Limite de usuários.
* Funcionalidades disponíveis.
* Situação comercial.

11.3. Assinaturas

O sistema deverá permitir acompanhar:

* Assinatura ativa.
* Assinatura pendente.
* Assinatura suspensa.
* Assinatura cancelada.
* Histórico de alterações.

A integração com gateways de pagamento poderá ser implementada posteriormente.

⸻

12. MODELO DE DADOS — ENTIDADES PREVISTAS

A estrutura definitiva será detalhada no documento 03-MODELO-DE-DADOS.md.

As entidades inicialmente previstas são:

Instituições

* School
* SchoolSettings
* SchoolBranding

Usuários e permissões

* User
* Membership
* Role
* Permission

Pessoas

* Student
* Teacher
* Guardian
* StudentGuardian

Estrutura acadêmica

* AcademicYear
* GradeLevel
* Class
* Subject
* Enrollment
* ClassEnrollment
* TeachingAssignment

Avaliações

* GradePeriod
* Assessment
* Grade

Frequência

* Attendance
* AttendanceRecord

Atividades

* Activity
* ActivitySubmission

Comunicação

* Announcement
* Notification

Segurança

* AuditLog
* Session

Comercial

* Plan
* Subscription
* BillingRecord

As entidades deverão possuir relacionamentos, restrições e índices adequados.

Todas as entidades que representarem informações pertencentes a uma instituição deverão possuir isolamento por school_id.

Entidades globais, como planos comerciais, poderão possuir regras próprias de acesso.

⸻

13. TECNOLOGIAS PREVISTAS

A arquitetura inicial utilizará:

Camada	Tecnologia
Frontend	React
Build	Vite
Linguagem	TypeScript
Estilização	Tailwind CSS
Backend	Node.js
API	Express
Banco de dados	PostgreSQL
ORM	Prisma
Autenticação	Sessões seguras com tokens
Hospedagem frontend	Vercel
Backend e banco	Railway
DNS e domínios	Cloudflare
Versionamento	GitHub

As escolhas poderão ser revisadas durante o documento técnico de arquitetura.

O PostgreSQL será a fonte oficial de dados.

O navegador não deverá ser utilizado como armazenamento definitivo de informações acadêmicas.

⸻

14. SEGURANÇA E LGPD

A segurança será um requisito fundamental do produto.

A plataforma deverá considerar:

1. Proteção de credenciais.
2. Senhas armazenadas com hash seguro.
3. Controle de autenticação e autorização.
4. Isolamento entre instituições.
5. Validação de vínculos entre alunos e responsáveis.
6. Registro de alterações acadêmicas.
7. Proteção de sessões.
8. Backups automatizados.
9. Procedimentos de recuperação.
10. Controle de acesso administrativo.
11. Política de retenção de dados.
12. Procedimentos para incidentes de segurança.

14.1. Proteção de menores

Como a plataforma atenderá estudantes menores de idade, deverá observar as disposições da LGPD relativas a crianças e adolescentes.

O tratamento deverá respeitar o melhor interesse dos titulares.

A implantação deverá prever:

* Definição dos papéis de controlador e operador.
* Contratos de tratamento de dados.
* Controle de acesso por necessidade.
* Minimização de dados coletados.
* Transparência sobre o tratamento.
* Procedimentos para solicitações dos titulares.
* Proteção dos dados dos responsáveis.
* Revisão jurídica dos documentos e procedimentos.

A plataforma não deverá coletar dados sensíveis ou informações desnecessárias para suas funcionalidades.

A conformidade jurídica deverá ser validada profissionalmente antes da operação comercial com dados reais.

⸻

15. ESCOPO DO MVP

O MVP será a primeira versão comercializável da plataforma.

Seu objetivo será validar a proposta de valor e permitir que uma escola utilize as funcionalidades acadêmicas essenciais.

15.1. Funcionalidades obrigatórias

Infraestrutura

* Aplicação centralizada.
* Backend centralizado.
* PostgreSQL.
* Autenticação.
* Cadastro de instituições.
* Arquitetura multi-tenant.
* Isolamento de dados.

Administração escolar

* Dashboard.
* Cadastro de alunos.
* Cadastro de responsáveis.
* Cadastro de professores.
* Cadastro de turmas.
* Cadastro de disciplinas.
* Matrículas.
* Ano letivo.
* Períodos avaliativos.
* Comunicados.

Professor

* Visualização das turmas.
* Consulta de alunos.
* Registro de frequência.
* Criação de atividades.
* Lançamento de notas.

Aluno

* Consulta de notas.
* Consulta de frequência.
* Consulta de atividades.
* Consulta de comunicados.

Responsável

* Visualização de alunos vinculados.
* Consulta de notas.
* Consulta de frequência.
* Consulta de atividades.
* Consulta de comunicados.

Administração NEXVG

* Cadastro de escolas.
* Ativação e desativação.
* Configuração de planos.
* Acompanhamento de usuários.
* Controle de assinaturas.

Site institucional

* Modelo institucional.
* Identidade visual.
* Informações da escola.
* Contato.
* Acesso ao portal.

15.2. Funcionalidades fora do MVP

Não serão desenvolvidas na primeira versão:

* Aplicativos nativos Android e iOS.
* Gestão financeira escolar completa.
* Cobrança automática de mensalidades.
* Emissão de boletos.
* Integração financeira bancária.
* Sistema avançado de provas online.
* Inteligência artificial pedagógica.
* Reconhecimento facial.
* Transporte escolar.
* Chat interno completo.
* Construtor de sites totalmente livre.

Essas funcionalidades poderão ser avaliadas em versões futuras.

⸻

16. REQUISITOS NÃO FUNCIONAIS

16.1. Responsividade

Todos os ambientes deverão funcionar adequadamente em:

* Computadores.
* Notebooks.
* Tablets.
* Smartphones.

A experiência mobile deverá ser considerada desde o início.

16.2. Desempenho

A plataforma deverá apresentar boa velocidade de carregamento e resposta.

As consultas deverão ser otimizadas para evitar lentidão conforme o número de escolas e registros aumentar.

16.3. Escalabilidade

A arquitetura deverá permitir a entrada de novas instituições sem necessidade de criar aplicações independentes.

16.4. Manutenibilidade

O código deverá ser organizado por módulos, com responsabilidades separadas.

16.5. Disponibilidade

A infraestrutura deverá possuir monitoramento e mecanismos de recuperação.

16.6. Integridade

As operações acadêmicas deverão preservar a consistência dos dados.

⸻

17. CRITÉRIOS DE ACEITAÇÃO DO MVP

O MVP somente poderá ser considerado apto para implantação piloto quando passar pelos seguintes testes:

Teste 1 — Multi-tenant

Cadastrar pelo menos duas escolas e comprovar que os dados de uma não podem ser acessados pela outra.

Teste 2 — Autenticação

Comprovar que usuários não autenticados não conseguem acessar ambientes protegidos.

Teste 3 — Permissões

Comprovar que cada perfil possui somente os acessos autorizados.

Teste 4 — Professor

Comprovar que o professor visualiza apenas as turmas e disciplinas atribuídas.

Teste 5 — Responsável

Comprovar que o responsável acessa somente os estudantes aos quais está vinculado.

Teste 6 — Aluno

Comprovar que o aluno acessa somente suas próprias informações.

Teste 7 — Notas

Comprovar que notas podem ser registradas, consultadas e alteradas de forma controlada.

Teste 8 — Frequência

Comprovar que registros de frequência podem ser realizados e consultados.

Teste 9 — Personalização

Comprovar que a identidade visual de uma escola não interfere nas demais.

Teste 10 — Administração NEXVG

Comprovar que a equipe autorizada consegue cadastrar e administrar instituições.

Teste 11 — Responsividade

Comprovar que os principais fluxos funcionam em dispositivos móveis.

Teste 12 — Recuperação

Comprovar a existência de backups e testar a recuperação dos dados.

A aprovação desses testes deverá ser documentada.

⸻

18. ROADMAP DE DESENVOLVIMENTO

O desenvolvimento será dividido em oito etapas.

ETAPA 1 — Fundação

* Criação do repositório.
* Estrutura do frontend.
* Estrutura do backend.
* Configuração do banco.
* Configuração dos ambientes.
* Documentação técnica.

ETAPA 2 — Multi-tenant e segurança

* Cadastro de instituições.
* Identificação das escolas.
* Autenticação.
* Controle de permissões.
* Isolamento de dados.
* Auditoria.

ETAPA 3 — Estrutura acadêmica

* Usuários.
* Alunos.
* Professores.
* Responsáveis.
* Turmas.
* Disciplinas.
* Matrículas.
* Ano letivo.

ETAPA 4 — Gestão acadêmica

* Avaliações.
* Notas.
* Frequência.
* Atividades.
* Boletins.

ETAPA 5 — Portais

* Ambiente do professor.
* Portal do aluno.
* Portal dos responsáveis.

ETAPA 6 — Comunicação e sites

* Comunicados.
* Notificações básicas.
* Personalização visual.
* Sites institucionais.

ETAPA 7 — Administração NEXVG

* Planos.
* Assinaturas.
* Controle de escolas.
* Indicadores.
* Suporte.

ETAPA 8 — Testes e lançamento

* Testes funcionais.
* Testes de segurança.
* Testes multi-tenant.
* Testes de desempenho.
* Implantação piloto.
* Preparação comercial.

⸻

19. DIRETRIZES DE DESENVOLVIMENTO

Todas as implementações deverão respeitar este documento.

As seguintes regras serão consideradas obrigatórias:

1. Não desenvolver funcionalidades fora do escopo aprovado sem autorização.
2. Não modificar a arquitetura central sem avaliar os impactos.
3. Não implementar isolamento multi-tenant apenas no frontend.
4. Não permitir que usuários definam livremente a instituição de uma operação protegida.
5. Não armazenar dados acadêmicos permanentemente no navegador.
6. Não misturar responsabilidades de autenticação com registros acadêmicos.
7. Não desenvolver módulos grandes sem planejamento prévio.
8. Implementar e testar cada módulo antes de avançar.
9. Atualizar a documentação quando houver mudanças aprovadas.
10. Preservar a integridade dos dados existentes.
11. Criar migrations controladas para alterações no banco.
12. Não utilizar dados reais de estudantes em testes de desenvolvimento.
13. Não considerar uma funcionalidade concluída apenas porque sua interface está pronta.
14. Toda funcionalidade deverá possuir validação no backend.
15. Funcionalidades críticas de segurança deverão possuir testes automatizados.

⸻

20. DOCUMENTOS COMPLEMENTARES

Este PRD será a referência principal de requisitos do produto.

Ele deverá ser complementado pelos seguintes documentos:

* 02-ARQUITETURA.md — arquitetura técnica e infraestrutura.
* 03-MODELO-DE-DADOS.md — tabelas, campos e relacionamentos.
* 04-REGRAS-DE-NEGOCIO.md — regras detalhadas de funcionamento.
* 05-SEGURANCA-LGPD.md — requisitos de segurança e privacidade.
* 06-ROADMAP.md — planejamento e acompanhamento do desenvolvimento.
* AGENTS.md — instruções permanentes para os agentes de desenvolvimento.

As mudanças deverão manter consistência entre todos os documentos.

⸻

21. PONTOS PENDENTES DE DEFINIÇÃO

Os itens abaixo ainda não estão suficientemente especificados e deverão ser decididos antes da implementação dos módulos correspondentes.

1. Modelo de cálculo de notas e médias.
2. Organização dos períodos avaliativos.
3. Regras de aprovação e recuperação.
4. Critérios de frequência e fechamento de diário.
5. Processo de matrícula e transferência.
6. Regras de encerramento de ano letivo.
7. Modelo de entrega e correção de atividades.
8. Processo de criação e recuperação de contas.
9. Forma de validação dos responsáveis.
10. Limites de alunos e usuários por plano.
11. Política de armazenamento de documentos.
12. Processo de implantação de uma nova escola.
13. Política de cancelamento e exportação dos dados.
14. Política de retenção e exclusão de informações.
15. Regras de domínio e personalização dos sites.

Essas decisões deverão ser documentadas antes de serem transformadas em código.

⸻

22. DEFINIÇÃO DE SUCESSO DO PRODUTO

O NEXVG Educação será considerado validado comercialmente quando conseguir:

* Atender mais de uma escola na mesma plataforma.
* Permitir que cada instituição opere de forma independente.
* Disponibilizar os ambientes de todos os perfis.
* Realizar operações acadêmicas essenciais.
* Manter a segurança e integridade das informações.
* Permitir personalização institucional.
* Ser administrado pela NEXVG sem intervenção técnica constante.
* Ser contratado e utilizado por uma escola piloto.

O objetivo de longo prazo é transformar o NEXVG Educação em um produto SaaS escalável, capaz de atender centenas de instituições de ensino.

⸻

FIM DO DOCUMENTO — PRD NEXVG EDUCAÇÃO

Documento-base de requisitos do produto.

NEXVG | Digital Solutions