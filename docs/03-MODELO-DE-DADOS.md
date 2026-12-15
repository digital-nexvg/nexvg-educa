MODELO DE DADOS — NEXVG EDUCAÇÃO

Versão: 1.0
Produto: NEXVG Educação
Banco de dados: PostgreSQL
ORM: Prisma
Modelo: SaaS Multi-Tenant
Status: Modelo conceitual inicial

⸻

1. OBJETIVO

Este documento define a estrutura conceitual do banco de dados do NEXVG Educação.

Seu objetivo é estabelecer:

* Entidades principais.
* Responsabilidade de cada entidade.
* Relacionamentos.
* Regras de integridade.
* Isolamento entre instituições.
* Estrutura de usuários e permissões.
* Organização dos dados acadêmicos.
* Histórico e auditoria.

Este documento será utilizado como referência para a futura implementação do schema do Prisma e das migrations do PostgreSQL.

Importante: este é o modelo conceitual inicial. Antes de criar o banco de produção, os relacionamentos, restrições e regras deverão ser revisados e detalhados tecnicamente.

2. PRINCÍPIOS DO MODELO

O banco de dados deverá respeitar os seguintes princípios:

1. PostgreSQL será a fonte oficial dos dados.
2. Uma única estrutura de banco atenderá várias instituições.
3. Cada instituição será identificada por um registro em School.
4. Os dados escolares deverão possuir vínculo com sua instituição.
5. Relacionamentos entre registros de escolas diferentes deverão ser impedidos.
6. Usuários poderão possuir vínculos com mais de uma instituição.
7. Permissões deverão considerar o usuário, a instituição e o contexto da operação.
8. Dados acadêmicos importantes deverão manter histórico quando necessário.
9. Operações sensíveis deverão possuir registros de auditoria.
10. Dados pessoais deverão ser minimizados e protegidos.

3. VISÃO GERAL DAS ENTIDADES

As entidades serão organizadas em grupos.

Grupo	Entidades principais
Instituições	School, SchoolSettings, SchoolBranding
Usuários	User, Membership, Session
Permissões	Role, Permission, MembershipRole, RolePermission
Pessoas	Student, Teacher, Guardian, StudentGuardian
Estrutura acadêmica	AcademicYear, GradeLevel, Class, Subject
Matrículas	Enrollment, ClassEnrollment, TeachingAssignment
Avaliações	GradePeriod, Assessment, Grade
Frequência	Attendance, AttendanceRecord
Atividades	Activity, ActivitySubmission
Comunicação	Announcement, AnnouncementRecipient
Segurança	AuditLog
Comercial	Plan, Subscription, BillingRecord

4. INSTITUIÇÕES

4.1. School

Representa cada escola contratante da plataforma.

Campos conceituais:

* id
* name
* legal_name
* document_number
* slug
* email
* phone
* address
* status
* created_at
* updated_at
* deleted_at

Responsabilidades:

* Identificar a instituição.
* Controlar seu estado de funcionamento.
* Ser a referência de isolamento dos dados.
* Permitir a personalização da escola.
* Relacionar usuários, alunos, professores e informações acadêmicas.

O campo slug deverá ser único e utilizado para identificar a escola na navegação.

O documento da instituição deverá possuir proteção adequada, acesso restrito e regras de unicidade conforme a política comercial e cadastral definida.

Status possíveis:

* PENDING
* ACTIVE
* SUSPENDED
* INACTIVE

4.2. SchoolSettings

Armazena configurações específicas da instituição.

Campos conceituais:

* id
* school_id
* academic_configuration
* contact_configuration
* portal_configuration
* website_configuration
* created_at
* updated_at

Cada escola deverá possuir suas próprias configurações.

4.3. SchoolBranding

Armazena a identidade visual da escola.

Campos:

* id
* school_id
* logo_url
* primary_color
* secondary_color
* accent_color
* banner_url
* favicon_url
* created_at
* updated_at

A identidade visual deverá ser carregada dinamicamente conforme a instituição autenticada ou o site público acessado.

5. USUÁRIOS E AUTENTICAÇÃO

5.1. User

Representa a identidade global de uma pessoa na plataforma.

Campos:

* id
* name
* email
* username (opcional, previsto para administradores; único na plataforma)
* password_hash
* phone
* status
* email_verified_at
* created_at
* updated_at

O usuário não deverá estar diretamente limitado a uma única escola.

Uma pessoa poderá ter vínculos diferentes em instituições diferentes.

O e-mail deverá seguir uma política global de identificação e unicidade, com normalização antes do armazenamento.

Os administradores NEXVG e escolares poderão entrar com nome de usuário único na plataforma. O e-mail continua fazendo parte da identidade.

Para o acesso inicial de desenvolvimento do superadministrador, o nome de usuário
é normalizado com remoção de espaços nas extremidades e conversão para minúsculas,
aceitando letras ASCII, números, ponto, hífen e sublinhado. O provisionamento
interativo normaliza também o e-mail e exige senha sem exibi-la no terminal.

5.2. Membership

Representa o vínculo entre um usuário e uma instituição.

Campos:

* id
* user_id
* school_id
* status
* created_at
* updated_at

Exemplo:

Um professor poderá possuir vínculo com duas escolas, mantendo permissões independentes em cada uma.

A combinação de user_id e school_id deverá ser única quando representar um vínculo institucional único.

Na implementação inicial do administrador escolar, MembershipRole associa o
vínculo a um papel institucional enumerado (`SCHOOL_ADMIN`), permitindo mais
de um papel por vínculo. O cadastro dinâmico de Role, Permission e
RolePermission continua previsto para etapas posteriores. A sessão escolar
referencia o vínculo utilizado, além do usuário; o backend valida que ambos
pertencem à mesma pessoa e estão ativos.

O usuário criado para a escola possui indicação de troca obrigatória e prazo de
validade da senha provisória. School armazena também o e-mail de contato; os
dados já existentes permanecem válidos. Eventos de criação de escola, emissão
de senha provisória e troca inicial são registrados sem senhas em AuditLog.

5.3. Session

Representa uma sessão autenticada.

Campos:

* id
* user_id
* token_hash ou identificador seguro da sessão
* expires_at
* revoked_at
* created_at
* last_used_at

Sessões deverão permitir expiração, revogação e identificação de acessos.

Não armazenar tokens de sessão em texto puro quando não for necessário.

6. PAPÉIS E PERMISSÕES

A autorização deverá ser baseada em papéis e permissões, considerando a instituição.

6.1. Role

Representa um conjunto de permissões.

Exemplos:

* SUPER_ADMIN
* SCHOOL_ADMIN
* SECRETARY
* COORDINATOR
* TEACHER
* STUDENT
* GUARDIAN

Os papéis globais da plataforma deverão ser diferenciados dos papéis atribuídos dentro de uma instituição.
O modelo inicial utiliza UserGlobalRole para o papel global SUPER_ADMIN; ele não
concede acesso automático aos dados acadêmicos das instituições.

6.2. Permission

Representa uma ação autorizada.

Exemplos:

* students.create
* students.read
* students.update
* students.delete
* grades.create
* grades.read
* grades.update
* attendance.create
* attendance.read
* announcements.create
* school.settings.update
* users.manage

6.3. MembershipRole

Relaciona uma Membership com um Role.

Campos:

* id
* membership_id
* role_id
* created_at

Permite que um usuário tenha mais de um papel dentro da mesma instituição, quando autorizado.

6.4. RolePermission

Relaciona um Role com suas permissões.

Campos:

* id
* role_id
* permission_id

A autorização deverá considerar também restrições contextuais, como turma, disciplina e vínculo com aluno.

Um papel isoladamente não deverá conceder acesso irrestrito a todos os dados da escola.

7. PESSOAS

A estrutura deverá separar a identidade de acesso das informações acadêmicas e dos vínculos institucionais.

7.1. Student

Representa um aluno de uma instituição.

Campos:

* id
* school_id
* user_id (opcional)
* full_name
* birth_date
* registration_number
* status
* created_at
* updated_at

O aluno poderá possuir uma conta de acesso própria, mas o cadastro acadêmico não deverá depender obrigatoriamente da existência de uma conta.

O número de matrícula deverá seguir uma regra de unicidade dentro da instituição.

Dados pessoais adicionais deverão ser incluídos somente quando necessários.

Na implementação inicial, o cadastro também contém CPF opcional, sexo, endereço,
contato do responsável, turno e indicadores de entrega de três documentos.
O número de matrícula é gerado automaticamente e é único por escola. Novos
cadastros criam uma conta de aluno; registros anteriores não recebem acesso
automaticamente. Não há anexos ou dados de saúde nesta etapa. A turma é opcional; quando
selecionada, cria-se a matrícula e o vínculo de turma correspondentes. A mudança
de uma turma já vinculada permanece indisponível até a implementação do processo
de transferência com histórico.

A escola pode registrar a saída e solicitar a análise de exclusão. A saída
encerra vínculos ativos sem apagar o histórico. Solicitações ficam pendentes e
não executam a exclusão; a conferência pela NEXVG e a proteção da restauração
permanecem pendentes. A funcionalidade é destinada apenas a dados fictícios até
a validação das proteções pendentes.

7.2. Teacher

Representa um professor vinculado à escola.

Campos:

* id
* school_id
* user_id
* full_name
* registration_number
* professional_information
* status
* created_at
* updated_at

O professor deverá possuir um usuário associado para acessar o portal.

O acesso acadêmico será limitado às atribuições autorizadas.

7.3. Guardian

Representa um responsável legal ou autorizado de um aluno.

Campos:

* id
* school_id
* user_id
* full_name
* phone
* email
* status
* created_at
* updated_at

O responsável deverá possuir uma conta de usuário para acessar o portal.
Na implementação atual, os dados da conta e seu vínculo institucional são
representados por User e Membership com o papel GUARDIAN, sem tabela Guardian
separada. O e-mail identifica a conta do responsável.

7.4. StudentGuardian

Representa o vínculo entre aluno e responsável.

Campos:

* id
* school_id
* student_id
* guardian_id
* relationship
* is_primary
* receives_academic_notifications
* receives_administrative_notifications
* created_at
* updated_at

Um responsável poderá acompanhar mais de um aluno.

Um aluno poderá possuir mais de um responsável.

Na implementação inicial, StudentGuardian associa a matrícula institucional do
responsável ao aluno da mesma escola, com vínculo ativo validado pela escola.
O cadastro cria um vínculo por vez; é possível reutilizar uma conta de
responsável ativa já vinculada à mesma escola.

O vínculo deverá ser validado pela instituição antes de liberar o acesso às informações acadêmicas.

8. ESTRUTURA ACADÊMICA

8.1. AcademicYear

Representa o ano letivo da instituição.

Campos:

* id
* school_id
* name
* start_date
* end_date
* status
* created_at
* updated_at

Exemplo:

* Ano letivo 2026.
* Ano letivo 2027.

Uma escola poderá manter anos letivos anteriores para consulta histórica.

8.2. GradeLevel

Representa uma etapa, série ou ano escolar.

Campos:

* id
* school_id
* name
* education_segment
* description
* display_order
* status
* created_at
* updated_at

Exemplos:

* 1º ano do Ensino Fundamental.
* 5º ano do Ensino Fundamental.
* 1ª série do Ensino Médio.
* 3ª série do Ensino Médio.

A estrutura deverá permitir que cada escola configure suas etapas de ensino.

8.3. Class

Representa uma turma de determinado ano letivo.

Campos:

* id
* school_id
* academic_year_id
* grade_level_id
* name
* shift
* capacity
* status
* created_at
* updated_at

Exemplos:

* 6º Ano A — Manhã.
* 6º Ano B — Tarde.
* 1ª Série A — Manhã.

Uma turma deverá pertencer a uma única instituição e a um único ano letivo.

8.4. Subject

Representa uma disciplina.

Campos:

* id
* school_id
* name
* description
* workload
* status
* created_at
* updated_at

Exemplos:

* Matemática.
* Português.
* História.
* Geografia.
* Ciências.
* Inglês.

A estrutura deverá permitir disciplinas configuráveis por instituição.

9. MATRÍCULAS E ATRIBUIÇÕES

9.1. Enrollment

Representa a matrícula de um aluno em uma instituição e em um ano letivo. O cadastro Student permanece o mesmo ao longo de sua trajetória na instituição.

Campos:

* id
* school_id
* student_id
* academic_year_id
* grade_level_id
* enrollment_number
* enrollment_date
* end_date (opcional)
* status
* created_at
* updated_at

Status possíveis:

* PENDING
* ACTIVE
* TRANSFERRED
* CANCELLED
* COMPLETED

A matrícula deverá possuir integridade referencial com aluno, instituição, série ou etapa e ano letivo.

Deverá existir no máximo uma matrícula por aluno, instituição e ano letivo, independentemente da situação. Uma eventual continuidade no mesmo ano deverá manter o mesmo registro e preservar o histórico das mudanças de situação. A rematrícula em outro ano deverá criar um novo registro.

A turma pode ainda não estar definida. As mudanças de turma deverão ser registradas em ClassEnrollment, sem substituir os vínculos anteriores.

9.2. ClassEnrollment

Representa o vínculo de uma matrícula com uma turma durante um intervalo de tempo.

Campos:

* id
* school_id
* enrollment_id
* class_id
* start_date
* end_date (opcional)
* created_at
* updated_at

A turma e a matrícula deverão pertencer à mesma instituição e ao mesmo ano letivo. Os intervalos de turmas de uma mesma matrícula não poderão se sobrepor. A mudança de turma encerra o vínculo anterior e cria outro, preservando o histórico; não altera registros acadêmicos anteriores.

A integridade dos relacionamentos e a ausência de sobreposição deverão ser garantidas também diante de operações simultâneas, usando restrições e transações adequadas no banco.

9.3. TeachingAssignment

Representa a atribuição de um professor a uma turma e disciplina.

Campos:

* id
* school_id
* teacher_id
* class_id
* subject_id
* academic_year_id
* status
* created_at
* updated_at

O professor somente poderá acessar os dados acadêmicos correspondentes às atribuições válidas.

A estrutura deverá permitir que um professor lecione diferentes disciplinas ou turmas.

10. AVALIAÇÕES E NOTAS

10.1. GradePeriod

Representa um período avaliativo.

Campos:

* id
* school_id
* academic_year_id
* name
* start_date
* end_date
* display_order
* status
* created_at
* updated_at

Exemplos:

* 1º bimestre.
* 2º bimestre.
* 3º bimestre.
* 4º bimestre.

A quantidade e a configuração dos períodos poderão variar entre instituições.

10.2. Assessment

Representa uma avaliação ou atividade avaliativa.

Campos:

* id
* school_id
* teaching_assignment_id
* grade_period_id
* title
* description
* assessment_date
* maximum_score
* weight
* status
* created_at
* updated_at

Exemplos:

* Prova mensal.
* Trabalho.
* Avaliação bimestral.
* Atividade avaliativa.

10.3. Grade

Representa a nota de um aluno em uma avaliação.

Campos:

* id
* school_id
* assessment_id
* student_id
* enrollment_id
* class_enrollment_id
* score
* comments
* created_by
* updated_by
* created_at
* updated_at

A nota deverá respeitar o valor máximo da avaliação e as regras de arredondamento definidas pela instituição.

A matrícula, o vínculo com a turma, o aluno e a avaliação deverão pertencer ao mesmo contexto institucional e acadêmico. A nota deverá permanecer vinculada ao contexto em que foi registrada, mesmo após mudança de turma ou ano letivo.

Alterações relevantes deverão ser registradas na auditoria.

O sistema deverá manter a identificação de quem criou ou alterou a nota.

A estrutura de histórico de notas deverá permitir recuperar alterações anteriores sem depender apenas do valor atual.

10.4. Frequência

AttendanceRecord deverá estar vinculado à matrícula e ao respectivo ClassEnrollment, além do registro de aula ou frequência. Os vínculos deverão pertencer à mesma instituição e ao contexto acadêmico correspondente. Mudanças posteriores de turma não deverão alterar o contexto dos registros anteriores.

11. ATIVIDADES

11.1. Activity

Representa uma atividade disponibilizada pelo professor.

Campos:

* id
* school_id
* teaching_assignment_id
* title
* description
* published_at
* due_date
* status
* created_at
* updated_at

11.2. ActivitySubmission

Representa a entrega ou resposta de um aluno.

Campos:

* id
* school_id
* activity_id
* student_id
* submission_text
* attachment_reference
* submitted_at
* status
* feedback
* created_at
* updated_at

O sistema deverá impedir entregas vinculadas a alunos que não estejam autorizados a participar da atividade.

Arquivos enviados deverão ser armazenados em serviço apropriado, e não diretamente no banco.
12. COMUNICAÇÃO

12.1. Announcement

Representa um comunicado publicado pela escola.

Campos:

* id
* school_id
* title
* content
* author_user_id
* target_type
* published_at
* expires_at
* status
* created_at
* updated_at

Os comunicados poderão ser direcionados a:

* Toda a escola.
* Professores.
* Alunos.
* Responsáveis.
* Turmas específicas.

12.2. AnnouncementRecipient

Representa os destinatários específicos de um comunicado.

Campos:

* id
* school_id
* announcement_id
* recipient_user_id
* read_at
* created_at

O sistema deverá permitir acompanhar a leitura de comunicados quando essa funcionalidade estiver habilitada.

A estratégia de direcionamento deverá evitar duplicação desnecessária de destinatários e respeitar os vínculos institucionais.

13. AUDITORIA

13.1. AuditLog

Registra operações importantes realizadas na plataforma.

Campos:

* id
* school_id (opcional para eventos globais)
* user_id
* action
* entity_type
* entity_id
* previous_data
* new_data
* ip_address (quando necessário)
* created_at

Exemplos:

* Nota alterada.
* Frequência corrigida.
* Matrícula cancelada.
* Permissão modificada.
* Responsável vinculado a aluno.
* Configuração institucional alterada.

O registro de auditoria deverá ser protegido contra alterações indevidas.

Não registrar senhas, tokens ou informações sensíveis desnecessárias.

A retenção deverá respeitar a política definida para a plataforma.

14. PLANOS E ASSINATURAS

14.1. Plan

Representa os planos comerciais oferecidos pela NEXVG.

Campos:

* id
* name
* description
* price
* billing_cycle
* max_students
* max_users
* features
* status
* created_at
* updated_at

Os limites e recursos deverão ser configuráveis.

14.2. Subscription

Representa a assinatura de uma instituição.

Campos:

* id
* school_id
* plan_id
* status
* start_date
* current_period_start
* current_period_end
* cancellation_date
* created_at
* updated_at

Status possíveis:

* TRIAL
* ACTIVE
* PAST_DUE
* SUSPENDED
* CANCELLED

14.3. BillingRecord

Representa registros financeiros associados à assinatura.

Campos:

* id
* subscription_id
* amount
* status
* due_date
* paid_at
* payment_reference
* created_at
* updated_at

A integração com meios de pagamento será implementada em etapa posterior.

Dados de cartão não deverão ser armazenados diretamente na plataforma.

15. RELACIONAMENTOS PRINCIPAIS

A estrutura conceitual deverá respeitar os seguintes relacionamentos:

* School possui várias Memberships.
* User pode possuir várias Memberships.
* Membership pode possuir vários Roles.
* Role pode possuir várias Permissions.
* School possui vários Students.
* School possui vários Teachers.
* School possui vários Guardians.
* Student pode possuir vários Guardians.
* Guardian pode acompanhar vários Students.
* School possui vários AcademicYears.
* AcademicYear possui várias Classes.
* GradeLevel possui várias Classes.
* Enrollment possui vários ClassEnrollments históricos.
* Class possui vários ClassEnrollments.
* Student pode possuir várias Enrollments históricas.
* Teacher possui várias TeachingAssignments.
* Subject possui várias TeachingAssignments.
* TeachingAssignment possui várias Assessments.
* Assessment possui várias Grades.
* Student e Enrollment possuem várias Grades.
* ClassEnrollment possui várias Grades e AttendanceRecords.
* Class possui vários registros de Attendance.
* Attendance possui vários AttendanceRecords.
* TeachingAssignment possui várias Activities.
* Activity possui várias ActivitySubmissions.
* School possui vários Announcements.
* School possui uma Subscription vigente conforme as regras comerciais.
* Subscription pertence a um Plan.

Todos os relacionamentos entre registros pertencentes a uma escola deverão respeitar a mesma instituição.

16. REGRAS DE INTEGRIDADE E ISOLAMENTO

O isolamento entre escolas deverá ser tratado como requisito estrutural do banco de dados.

16.1. Chaves e restrições

Sempre que possível, utilizar restrições compostas para garantir que relacionamentos escolares pertençam à mesma instituição.

Exemplo conceitual:

Uma matrícula não poderá relacionar um aluno da Escola Alfa a uma turma da Escola Beta.

O banco deverá possuir mecanismos de integridade para impedir esse tipo de associação.

16.2. Índices

Criar índices para consultas frequentes.

Exemplos:

* school_id.
* user_id.
* student_id.
* teacher_id.
* class_id.
* academic_year_id.
* assessment_id.
* attendance_date.

Combinações de campos deverão ser avaliadas conforme as consultas reais.

16.3. Row Level Security

As tabelas que armazenam dados escolares deverão utilizar políticas de isolamento no PostgreSQL quando aplicável.

O contexto da instituição deverá ser estabelecido de maneira segura pelo backend.

As políticas deverão ser testadas com usuários e instituições diferentes.

A aplicação deverá utilizar um papel de banco com privilégios limitados, evitando que a conexão normal contorne as políticas de segurança.

17. EXCLUSÃO E HISTÓRICO

A exclusão de registros deverá respeitar o impacto acadêmico e administrativo.

Não utilizar exclusão em cascata indiscriminadamente.

Registros históricos importantes, como matrículas, notas, frequência e auditoria, deverão possuir regras específicas de retenção.

Quando necessário, utilizar exclusão lógica, com campos como:

* deleted_at
* deleted_by

A exclusão lógica não deverá substituir as políticas legais de retenção e eliminação de dados pessoais.

18. DADOS QUE NÃO DEVEM SER ARMAZENADOS SEM NECESSIDADE

Evitar coletar informações que não sejam necessárias ao funcionamento da plataforma.

Não criar campos genéricos para armazenar dados sensíveis sem justificativa.

Dados pessoais e documentos deverão ter acesso restrito.

Arquivos e documentos deverão possuir controle de acesso, retenção e proteção adequada, preferencialmente em armazenamento externo seguro.

19. CONVENÇÕES DE IMPLEMENTAÇÃO

Na implementação do banco de dados, deverão ser adotadas as seguintes convenções:

* Utilizar UUIDs como identificadores primários.
* Utilizar created_at e updated_at nas entidades que exigirem histórico de criação e atualização.
* Utilizar nomes consistentes para tabelas e campos.
* Padronizar os tipos de dados.
* Utilizar relacionamentos explícitos.
* Definir restrições de unicidade.
* Criar índices conforme as necessidades de consulta.
* Utilizar migrations versionadas.
* Evitar campos genéricos que dificultem a validação e manutenção.
* Documentar decisões relevantes sobre o modelo.

Datas e horários deverão ser armazenados de maneira consistente, preferencialmente em UTC, com apresentação conforme o fuso horário configurado para a instituição.

Valores monetários deverão utilizar tipos numéricos apropriados, evitando imprecisão de ponto flutuante.

Campos de status deverão utilizar valores padronizados e documentados.

20. CONVENÇÕES DE IMPLEMENTAÇÃO

Na implementação do banco de dados, deverão ser adotadas as seguintes convenções:

* Utilizar UUIDs como identificadores primários.
* Utilizar created_at e updated_at nas entidades que exigirem histórico de criação e atualização.
* Utilizar nomes consistentes para tabelas e campos.
* Padronizar os tipos de dados.
* Utilizar relacionamentos explícitos.
* Definir restrições de unicidade.
* Criar índices conforme as necessidades de consulta.
* Utilizar migrations versionadas.
* Evitar campos genéricos que dificultem a validação e manutenção.
* Documentar decisões relevantes sobre o modelo.

Datas e horários deverão ser armazenados de maneira consistente, preferencialmente em UTC, com apresentação conforme o fuso horário configurado para a instituição.

Valores monetários deverão utilizar tipos numéricos apropriados, evitando imprecisão de ponto flutuante.

Campos de status deverão utilizar valores padronizados e documentados.

21. ESTRATÉGIA DE IMPLEMENTAÇÃO

O modelo de dados deverá ser implementado progressivamente.

Não criar todas as tabelas de uma só vez sem validar os relacionamentos e as regras de negócio.

Ordem inicial recomendada:

Etapa 1 — Fundação

* School.
* SchoolSettings.
* SchoolBranding.
* User.
* Membership.
* Session.
* Role.
* Permission.
* MembershipRole.
* RolePermission.

Etapa 2 — Estrutura escolar

* Student.
* Teacher.
* Guardian.
* StudentGuardian.
* AcademicYear.
* GradeLevel.
* Class.
* Subject.
* Enrollment.
* ClassEnrollment.
* TeachingAssignment.

Etapa 3 — Gestão acadêmica

* GradePeriod.
* Assessment.
* Grade.
* Attendance.
* AttendanceRecord.
* Activity.
* ActivitySubmission.

Etapa 4 — Comunicação e administração

* Announcement.
* AnnouncementRecipient.
* AuditLog.
* Plan.
* Subscription.
* BillingRecord.

A ordem poderá ser ajustada conforme as dependências técnicas e as regras de negócio aprovadas.

22. TESTES DO MODELO DE DADOS

Antes de considerar o modelo pronto para produção, deverão ser realizados testes para verificar:

1. Uma escola não consegue relacionar seus registros a alunos ou turmas de outra escola.
2. Um usuário pode possuir vínculos com instituições diferentes sem misturar permissões.
3. Uma matrícula é única por aluno, escola e ano letivo, e seus vínculos de turma mantêm integridade e histórico sem sobreposição.
4. Um professor só pode receber atribuições válidas dentro de sua instituição.
5. Uma nota está associada à matrícula, ao vínculo de turma, à avaliação e ao aluno autorizado, preservando seu contexto após uma transferência.
6. Uma frequência está associada à matrícula e ao vínculo de turma correspondentes, sem duplicidade indevida e sem perda do contexto histórico.
7. Um responsável não consegue ser vinculado a alunos de outra instituição sem um vínculo institucional válido.
8. A auditoria registra operações relevantes.
9. As restrições do banco impedem relacionamentos inconsistentes.
10. As políticas de Row Level Security funcionam corretamente com os papéis utilizados pela aplicação.

Os testes deverão utilizar instituições fictícias, como Escola Alfa e Escola Beta.

23. PONTOS QUE PRECISAM DE DEFINIÇÃO ANTES DA IMPLEMENTAÇÃO DEFINITIVA

Algumas regras ainda deverão ser detalhadas no documento 04-REGRAS-DE-NEGOCIO.md.

Entre elas:

* Processo de matrícula e rematrícula.
* Transferência de alunos.
* Progressão entre séries.
* Regras de cálculo de notas.
* Média mínima e recuperação.
* Configuração de períodos avaliativos.
* Frequência e justificativas.
* Regras de acesso dos responsáveis.
* Convite e ativação de usuários.
* Regras de exclusão e arquivamento.
* Limites de alunos e usuários por plano.
* Suspensão e reativação de instituições.

Não presumir regras acadêmicas universais. A plataforma deverá permitir configurações institucionais quando necessário.

24. DIRETRIZ FINAL

O modelo de dados do NEXVG Educação deverá oferecer uma base confiável para o funcionamento de uma plataforma escolar multi-tenant.

A prioridade é garantir:

* Integridade dos dados.
* Isolamento entre instituições.
* Relacionamentos consistentes.
* Histórico acadêmico confiável.
* Segurança das informações.
* Flexibilidade para diferentes escolas.
* Capacidade de evolução.

O banco deverá ser projetado para atender às necessidades do MVP sem criar complexidade desnecessária, mas sem comprometer a possibilidade de crescimento futuro.

Nenhuma implementação definitiva do banco de produção deverá acontecer antes da revisão do modelo, dos relacionamentos e das regras de negócio.