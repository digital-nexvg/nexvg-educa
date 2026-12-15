04. REGRAS DE NEGÓCIO — NEXVG EDUCAÇÃO

1. OBJETIVO

Este documento define as regras funcionais e operacionais do NEXVG Educação.

Ele complementa o PRD, a arquitetura e o modelo de dados, estabelecendo como os principais processos do sistema devem funcionar.

Todas as funcionalidades devem respeitar estas regras.

Em caso de conflito entre uma implementação e uma regra documentada, a regra documentada deve prevalecer até que uma alteração seja formalmente aprovada.

⸻

2. PRINCÍPIOS GERAIS

1. Cada escola representa uma instituição independente dentro da plataforma.
2. Nenhuma escola pode visualizar ou modificar dados de outra instituição.
3. Toda operação deve validar a identidade, a escola e as permissões do usuário no backend.
4. O frontend não é responsável por garantir segurança ou isolamento de dados.
5. Informações acadêmicas devem manter histórico e rastreabilidade.
6. Alterações importantes devem gerar registros de auditoria.
7. Um usuário pode possuir vínculos e permissões diferentes em mais de uma escola.
8. O acesso deve ser concedido somente quando existir vínculo válido e autorização correspondente.
9. Dados de alunos menores de idade devem receber proteção especial.
10. Nenhuma funcionalidade deve comprometer a integridade dos registros acadêmicos.

⸻

3. INSTITUIÇÕES E MULTI-TENANT

3.1 Cadastro de escolas

O cadastro de uma instituição deve ser realizado pelo painel administrativo da NEXVG.

Cada escola deve possuir:

* Identificador único.
* Nome da instituição.
* Nome de exibição.
* CNPJ, quando aplicável.
* Dados de contato.
* Endereço.
* Identificador de acesso no sistema.
* Plano contratado.
* Situação da assinatura.
* Status operacional.
* Configurações de identidade visual.

3.2 Identificação da escola

Cada instituição terá um identificador próprio para acesso ao ambiente escolar.

Exemplo:

* app.nexvg.com.br/colegio-alfa
* app.nexvg.com.br/colegio-beta

O identificador da URL serve para localizar o ambiente, mas não representa uma autorização de acesso.

O backend deve validar se o usuário autenticado possui vínculo ativo com a instituição solicitada.

3.3 Isolamento

Toda consulta ou alteração envolvendo dados escolares deve considerar o contexto da instituição.

O backend nunca deve confiar em um school_id enviado livremente pelo frontend.

O contexto da escola deve ser obtido e validado a partir da sessão e dos vínculos autorizados do usuário.

⸻

4. USUÁRIOS, CONVITES E ACESSOS

4.1 Cadastro de usuários

O sistema deve permitir que a escola cadastre ou convide:

* Administradores.
* Funcionários da secretaria.
* Coordenadores.
* Professores.
* Alunos.
* Responsáveis.

O cadastro de uma pessoa e a criação de uma conta de acesso são processos relacionados, mas não necessariamente simultâneos.

Uma pessoa pode existir no cadastro escolar sem possuir acesso ao sistema.

4.2 Convites

Quando aplicável, a escola poderá enviar um convite para ativação de acesso.

O convite deve:

* Estar associado à escola.
* Identificar o usuário ou pessoa convidada.
* Possuir prazo de validade.
* Ser de uso controlado.
* Não permitir ativação por terceiros.
* Ser invalidado após utilização ou cancelamento.

4.3 Ativação

A conta somente deve ser ativada após a conclusão do processo de validação definido pela plataforma.

O usuário deve criar ou configurar suas credenciais de acesso com segurança.

Para o primeiro administrador escolar criado pela NEXVG, o superadministrador
informa nome, e-mail, login único e senha provisória, entregue fora do sistema
por canal seguro. A senha provisória vale 48 horas e deve ser alterada no
primeiro acesso, antes do acesso aos dados escolares. A NEXVG pode emitir nova
senha provisória quando necessário; isso encerra as sessões do usuário.
O primeiro acesso cria um usuário novo, com um vínculo ativo de administrador
na escola cadastrada. Associação posterior de usuários já existentes e seleção
entre múltiplas escolas continuam pendentes.

4.4 Suspensão

A escola poderá solicitar ou realizar a suspensão de um acesso, conforme suas permissões.

A suspensão de uma conta não deve apagar automaticamente o histórico acadêmico da pessoa.

⸻

5. PAPÉIS E PERMISSÕES

As permissões devem ser verificadas no backend.

5.1 Superadministrador NEXVG

Pode:

* Cadastrar instituições.
* Configurar planos.
* Ativar ou suspender escolas.
* Consultar informações administrativas e operacionais.
* Gerenciar assinaturas.
* Gerenciar configurações gerais da plataforma.
* Administrar suporte técnico.

O acesso a dados acadêmicos individuais não deve ser indiscriminado.

Qualquer acesso excepcional a informações acadêmicas deve possuir justificativa, autorização adequada e registro de auditoria.

5.2 Administrador escolar

Pode:

* Gerenciar configurações da instituição.
* Gerenciar usuários e permissões da escola.
* Cadastrar alunos, responsáveis e professores.
* Gerenciar turmas e disciplinas.
* Gerenciar matrículas.
* Consultar informações acadêmicas.
* Publicar comunicados.
* Gerenciar o site institucional.

5.3 Secretaria escolar

Pode, conforme as permissões concedidas:

* Cadastrar alunos.
* Cadastrar responsáveis.
* Gerenciar matrículas.
* Atualizar dados cadastrais.
* Consultar informações acadêmicas necessárias às suas atividades.
* Gerenciar documentos e registros administrativos previstos no sistema.

Não deve alterar notas ou frequência sem autorização específica.

5.4 Coordenador pedagógico

Pode:

* Consultar turmas e alunos.
* Consultar notas e frequência.
* Acompanhar o desempenho acadêmico.
* Consultar atividades.
* Acompanhar o trabalho dos professores.
* Publicar comunicados pedagógicos.
* Acessar relatórios pedagógicos autorizados.

5.5 Professor

Pode:

* Visualizar as turmas às quais está vinculado.
* Visualizar as disciplinas atribuídas.
* Consultar os alunos dessas turmas.
* Registrar frequência.
* Criar atividades.
* Registrar e atualizar notas.
* Consultar o desempenho dos alunos sob sua responsabilidade.
* Publicar informações pedagógicas conforme suas permissões.

Não pode acessar turmas ou disciplinas às quais não está atribuído.

5.6 Aluno

Pode:

* Visualizar seus próprios dados acadêmicos.
* Consultar notas.
* Consultar frequência.
* Visualizar atividades.
* Consultar prazos.
* Visualizar comunicados destinados a ele.
* Consultar calendário escolar.

Não pode visualizar informações de outros alunos.

5.7 Responsável

Pode:

* Visualizar os alunos aos quais está formalmente vinculado.
* Alternar entre os filhos vinculados à sua conta.
* Consultar notas.
* Consultar frequência.
* Visualizar atividades.
* Consultar comunicados.
* Consultar calendário escolar.

O responsável não deve visualizar informações de alunos sem vínculo validado.

Um responsável pode possuir vínculo com mais de um aluno.

Um aluno também pode possuir mais de um responsável autorizado.

⸻

6. ANO LETIVO E ESTRUTURA ACADÊMICA

6.1 Ano letivo

Cada escola poderá cadastrar seus anos letivos.

Um ano letivo deve possuir:

* Nome ou identificação.
* Data de início.
* Data de término.
* Status.
* Períodos avaliativos associados.

O sistema deve permitir a existência de anos letivos anteriores para consulta histórica.

6.2 Séries e etapas

A instituição poderá configurar as etapas de ensino e séries oferecidas.

Exemplos:

* 6º ano.
* 7º ano.
* 8º ano.
* 9º ano.
* 1ª série do Ensino Médio.
* 2ª série do Ensino Médio.
* 3ª série do Ensino Médio.

A nomenclatura e a organização devem ser configuráveis conforme a realidade da instituição.

6.3 Turmas

Cada turma deve estar vinculada a:

* Uma escola.
* Um ano letivo.
* Uma série ou etapa.
* Um identificador próprio.

Uma turma pode possuir diversos alunos, professores e disciplinas.

6.4 Disciplinas

As disciplinas devem ser cadastradas no contexto da instituição.

Exemplos:

* Matemática.
* Português.
* História.
* Geografia.
* Ciências.
* Inglês.

A associação entre professor, disciplina e turma deve ser explícita.

⸻

7. MATRÍCULAS, REMATRÍCULAS E TRANSFERÊNCIAS

7.1 Matrícula

A matrícula representa o vínculo acadêmico do aluno com uma escola em determinado ano letivo.

Cada matrícula deve estar associada a:

* Aluno.
* Instituição.
* Ano letivo.
* Série ou etapa.
* Data de matrícula.
* Situação.

Deve existir no máximo uma matrícula por aluno, instituição e ano letivo, independentemente da situação. Uma continuidade no mesmo ano utiliza o mesmo registro e preserva o histórico de situações. A turma pode não estar definida inicialmente.

Os vínculos com turmas devem ser registrados separadamente, com datas de ingresso e encerramento. Para uma mesma matrícula, os intervalos desses vínculos não podem se sobrepor.

7.2 Situações de matrícula

A matrícula poderá possuir situações como:

* Pré-matrícula.
* Ativa.
* Transferida.
* Cancelada.
* Concluída.

As transições devem respeitar regras de autorização e manter histórico.

7.3 Rematrícula

A rematrícula representa a continuidade do aluno em um novo ano letivo.

O sistema poderá facilitar a criação da nova matrícula utilizando informações cadastrais anteriores.

A nova matrícula deve ser um novo registro, sem sobrescrever o histórico do ano anterior.

7.4 Transferência

Na mudança de turma dentro da mesma instituição e ano letivo, o vínculo anterior deve ser encerrado e um novo vínculo criado, mantendo a mesma matrícula e preservando o histórico acadêmico.

A transferência para outra instituição ou o encerramento do vínculo deve registrar a mudança de situação da matrícula e preservar seu histórico.

Uma transferência não deve apagar notas, frequência ou registros anteriores.

O procedimento de transferência entre instituições diferentes deverá respeitar as regras de acesso e compartilhamento de dados aplicáveis.

7.5 Cancelamento

O cancelamento deve exigir permissão adequada e registro da justificativa, quando aplicável.

O cancelamento não deve representar exclusão automática dos registros acadêmicos.

⸻

8. PERÍODOS AVALIATIVOS

Cada ano letivo poderá possuir períodos avaliativos configuráveis.

Exemplos:

* Bimestre.
* Trimestre.
* Semestre.

A escola poderá definir:

* Nome do período.
* Data de início.
* Data de término.
* Ordem.
* Status.

O sistema não deve obrigar todas as instituições a utilizarem o mesmo calendário avaliativo.

O encerramento de um período deve impedir alterações comuns nos registros daquele período, salvo reabertura autorizada.

A reabertura deve ser registrada em auditoria.

⸻

9. AVALIAÇÕES E NOTAS

9.1 Cadastro de avaliações

O professor poderá criar avaliações para as turmas e disciplinas às quais está atribuído.

Cada avaliação deverá possuir:

* Nome.
* Descrição opcional.
* Disciplina.
* Turma.
* Período avaliativo.
* Data.
* Valor máximo.
* Status.

9.2 Registro de notas

Cada nota deverá estar vinculada a:

* Aluno.
* Matrícula.
* Vínculo da matrícula com a turma correspondente.
* Avaliação.
* Turma.
* Disciplina.
* Período avaliativo.
* Professor responsável pelo registro.

O sistema deve impedir notas acima do valor máximo da avaliação e valores fora dos limites definidos pela instituição.

9.3 Alteração de notas

Notas já registradas poderão ser alteradas somente por usuários autorizados.

Toda alteração relevante deverá registrar:

* Valor anterior.
* Novo valor.
* Usuário responsável.
* Data e horário.
* Justificativa, quando exigida.

9.4 Cálculo de médias

O sistema deverá permitir que cada escola configure seu modelo de cálculo de médias.

Não deve existir uma única fórmula obrigatória para todas as instituições.

As regras podem considerar:

* Média aritmética.
* Média ponderada.
* Pesos por avaliação.
* Recuperação.
* Nota mínima.
* Arredondamento.

As fórmulas aprovadas deverão ser documentadas e aplicadas de forma consistente.

9.5 Recuperação

A instituição poderá configurar avaliações ou períodos de recuperação.

O sistema não deve assumir automaticamente como a recuperação modifica a média final.

A fórmula deverá ser definida pela escola e aplicada conforme sua configuração.

9.6 Histórico

Alterações de notas não devem apagar o histórico anterior.

O aluno e o responsável devem visualizar apenas as informações liberadas pela instituição.

⸻

10. FREQUÊNCIA

10.1 Registro

O professor poderá registrar a frequência dos alunos nas aulas das turmas às quais está vinculado.

O registro deverá considerar:

* Aluno.
* Matrícula.
* Vínculo da matrícula com a turma correspondente.
* Turma.
* Disciplina, quando aplicável.
* Data.
* Aula ou período.
* Situação de presença.

10.2 Situações

O sistema poderá trabalhar inicialmente com:

* Presente.
* Falta.
* Atraso.
* Falta justificada.

A escola poderá configurar regras complementares futuramente.

10.3 Alterações

Registros de frequência poderão ser corrigidos por usuários autorizados.

Alterações deverão ser registradas em auditoria, mantendo o valor anterior e o novo valor.

10.4 Consulta

Alunos e responsáveis poderão consultar a frequência dos alunos vinculados.

O sistema poderá apresentar:

* Quantidade de presenças.
* Quantidade de faltas.
* Percentual de frequência.
* Histórico por período.
* Justificativas, conforme a política da instituição.

10.5 Cálculo

O cálculo do percentual de frequência deverá considerar a configuração acadêmica da escola.

O sistema não deve assumir que todas as instituições utilizam o mesmo critério de contabilização.

⸻

11. ATIVIDADES E SUBMISSÕES

11.1 Criação de atividades

O professor poderá criar atividades para suas turmas.

Cada atividade poderá conter:

* Título.
* Descrição.
* Disciplina.
* Turma.
* Data de publicação.
* Prazo de entrega.
* Anexos, quando habilitados.
* Orientações.
* Status.

11.2 Disponibilização

Uma atividade deverá ser disponibilizada somente aos alunos da turma correspondente.

O professor poderá definir se a atividade estará visível imediatamente ou em uma data futura.

11.3 Entrega

Quando a entrega digital estiver habilitada, o aluno poderá enviar sua resposta ou arquivo pelo sistema.

Cada entrega deverá estar associada ao aluno e à atividade correspondente.

11.4 Correção

O professor poderá consultar as entregas, registrar comentários e atribuir nota quando aplicável.

O aluno poderá consultar o resultado após a liberação.

11.5 Prazos

O sistema deverá identificar atividades:

* Pendentes.
* Entregues.
* Atrasadas.
* Corrigidas.
* Encerradas.

As regras de atraso e aceitação de entregas devem ser configuráveis pela instituição ou pelo professor, conforme a política definida.

⸻

12. RESPONSÁVEIS E VÍNCULOS COM ALUNOS

12.1 Cadastro

Um responsável deverá possuir cadastro próprio e vínculo formal com um ou mais alunos.

Ao cadastrar um aluno, a escola informa nome e e-mail do responsável e confirma
que validou sua identidade e vínculo. Uma conta de responsável já cadastrada na
mesma escola pode ser reutilizada; e-mails de contas sem esse vínculo não são
associados automaticamente. O aluno acessa usando sua matrícula e o responsável
usa seu e-mail; ambos informam também o código da escola. Cadastros de alunos
anteriores não recebem contas automaticamente.

As senhas provisórias são individuais, geradas no navegador e mostradas uma vez
à escola, que deve entregá-las por canais seguros. Expiram em 48 horas e exigem
troca no primeiro acesso. A escola pode reemitir uma senha, encerrando as sessões
do usuário, desde que a conta não possua outros papéis ou vínculos escolares.
Ao registrar a saída, o acesso do aluno é desativado.

12.2 Validação

O vínculo entre responsável e aluno deverá ser validado pela instituição.

Não será permitido que um usuário escolha livremente qualquer aluno para acessar suas informações.

12.3 Múltiplos vínculos

O sistema deverá permitir:

* Um responsável vinculado a vários alunos.
* Um aluno vinculado a vários responsáveis.

Cada vínculo poderá possuir situação própria, como ativo ou inativo.

12.4 Acesso

O responsável somente poderá consultar informações dos alunos com vínculo ativo e autorizado.

A suspensão ou encerramento de um vínculo deverá impedir novos acessos às informações daquele aluno por meio desse vínculo.

⸻

13. COMUNICADOS

13.1 Criação

Usuários autorizados poderão criar comunicados dentro da instituição.

Cada comunicado poderá conter:

* Título.
* Conteúdo.
* Autor.
* Data de publicação.
* Data de expiração, quando aplicável.
* Status.
* Público destinatário.

13.2 Destinatários

O sistema deverá permitir direcionar comunicados para:

* Toda a escola.
* Administradores.
* Secretaria.
* Professores.
* Alunos.
* Responsáveis.
* Turmas específicas.

13.3 Visibilidade

O usuário somente poderá visualizar comunicados destinados ao seu perfil, vínculo ou grupo.

O backend deverá validar os destinatários e a instituição de origem.

13.4 Histórico

Comunicados publicados deverão manter histórico.

A edição ou exclusão lógica de um comunicado deverá respeitar as permissões e gerar auditoria quando aplicável.

⸻

14. CALENDÁRIO ESCOLAR

O calendário deverá permitir registrar eventos e datas importantes da instituição.

Exemplos:

* Início e término das aulas.
* Reuniões.
* Eventos escolares.
* Avaliações.
* Feriados.
* Atividades institucionais.

Os eventos poderão ser direcionados para toda a escola ou públicos específicos.

Alunos e responsáveis deverão visualizar apenas os eventos destinados a eles.

⸻

15. SITE INSTITUCIONAL

15.1 Configuração

Cada escola poderá configurar seu site institucional utilizando os modelos disponibilizados pela NEXVG.

As configurações poderão incluir:

* Logo.
* Cores.
* Imagens.
* Banner principal.
* Nome da instituição.
* Apresentação.
* Proposta pedagógica.
* Etapas de ensino.
* Estrutura.
* Galeria.
* Contatos.
* Endereço.
* Formulário de interesse ou matrícula.
* Link para acesso ao portal.

15.2 Personalização

A personalização deverá respeitar os limites dos templates disponíveis.

O MVP não deverá incluir um construtor totalmente livre de páginas.

15.3 Publicação

Somente usuários autorizados poderão alterar e publicar informações institucionais.

Cada site deverá exibir exclusivamente os dados da escola correspondente.

⸻

16. PLANOS, ASSINATURAS E LIMITES

16.1 Planos

A NEXVG poderá oferecer diferentes planos comerciais.

Cada plano poderá definir:

* Limite de alunos.
* Limite de usuários.
* Módulos disponíveis.
* Recursos adicionais.
* Condições comerciais.
* Valor recorrente.

16.2 Assinatura

Cada escola deverá possuir uma assinatura ou condição comercial associada.

O sistema deverá acompanhar:

* Plano contratado.
* Data de início.
* Situação.
* Próxima renovação, quando aplicável.
* Histórico de alterações.

16.3 Limites

O sistema deverá verificar os limites contratados antes de permitir operações que aumentem o consumo de recursos limitados.

Exemplo: impedir a criação de novos alunos quando o limite contratado for atingido, salvo autorização ou ampliação do plano.

16.4 Suspensão

A suspensão de uma escola deverá seguir uma regra administrativa definida pela NEXVG.

A suspensão não deve excluir os dados da instituição.

O comportamento de acesso durante a suspensão deverá ser controlado e informado aos usuários.

16.5 Reativação

A reativação deverá restaurar o acesso conforme a situação da assinatura e as condições administrativas.

⸻

17. IDENTIDADE VISUAL POR ESCOLA

Cada instituição poderá possuir configurações visuais próprias.

Exemplos:

* Logotipo.
* Cor principal.
* Cor secundária.
* Imagem de fundo ou banner.
* Nome de exibição.

A identidade visual deverá ser aplicada ao ambiente escolar e ao site institucional conforme os recursos disponíveis.

A personalização visual não poderá alterar regras de segurança, permissões ou funcionamento do sistema.

⸻

18. AUDITORIA E HISTÓRICO

O sistema deverá registrar operações relevantes.

Exemplos:

* Alteração de notas.
* Alteração de frequência.
* Alteração de matrícula.
* Alteração de permissões.
* Suspensão de usuários.
* Alteração de dados institucionais.
* Alteração de configurações acadêmicas.
* Acesso administrativo excepcional.

Cada registro deverá conter, quando aplicável:

* Usuário responsável.
* Instituição relacionada.
* Ação realizada.
* Tipo de registro afetado.
* Identificador do registro.
* Data e horário.
* Valores anteriores e posteriores, quando necessários.
* Justificativa, quando exigida.

Os registros de auditoria não devem ser editáveis por usuários comuns.

⸻

19. EXCLUSÃO E PRESERVAÇÃO DE DADOS

A exclusão de registros acadêmicos deverá ser controlada.

Sempre que necessário, deverá ser utilizada exclusão lógica ou alteração de status, preservando o histórico.

Exemplos:

* Aluno transferido.
* Professor desligado.
* Matrícula cancelada.
* Usuário suspenso.
* Turma encerrada.
* Ano letivo concluído.

A exclusão definitiva deverá considerar obrigações legais, finalidade do tratamento, prazos de retenção e procedimentos de proteção de dados.

O sistema não deve apagar automaticamente registros históricos em razão da desativação de um usuário ou encerramento de uma matrícula.

⸻

20. REGRAS DE SEGURANÇA E LGPD

1. O acesso deve ser validado no backend.
2. O isolamento entre instituições deve ser obrigatório.
3. Senhas nunca devem ser armazenadas em texto puro.
4. Dados pessoais devem ser coletados somente quando necessários.
5. O acesso de responsáveis deve depender de vínculo validado.
6. Operações acadêmicas relevantes devem ser auditáveis.
7. Dados reais de alunos não devem ser utilizados em ambientes de desenvolvimento sem autorização e medidas adequadas.
8. Arquivos enviados devem passar por validações de tipo, tamanho e segurança.
9. Sessões devem possuir mecanismos de proteção e expiração.
10. Backups devem ser protegidos e possuir procedimento de recuperação.
11. O tratamento de dados de crianças e adolescentes deve observar a legislação aplicável e o princípio do melhor interesse.
12. As responsabilidades da NEXVG e das escolas devem ser definidas contratualmente e conforme a operação real.

⸻

21. REGRAS DE INTERFACE E EXPERIÊNCIA

1. Cada perfil deve visualizar somente os recursos relevantes às suas atividades.
2. Menus e telas devem respeitar as permissões do usuário.
3. Mensagens de erro devem ser claras e não expor informações técnicas sensíveis.
4. Formulários devem validar os dados antes do envio.
5. Ações importantes devem apresentar confirmação quando necessário.
6. O sistema deve apresentar estados de carregamento, sucesso e erro.
7. A interface deve ser responsiva e utilizável em computadores, tablets e celulares.
8. A identidade visual da escola deve ser respeitada sem comprometer a consistência da plataforma.

Ocultar uma opção na interface não substitui a validação de permissão no backend.

⸻

22. REGRAS PARA FUNCIONALIDADES FUTURAS

Funcionalidades que não fazem parte do MVP não devem ser implementadas sem aprovação.

Possíveis evoluções:

* Gestão financeira escolar.
* Mensalidades e cobranças.
* Integrações bancárias.
* Aplicativo nativo.
* Notificações por WhatsApp.
* Notificações push.
* Provas online avançadas.
* Relatórios avançados.
* Inteligência artificial aplicada à educação.
* Integrações com plataformas externas.

A arquitetura deverá permitir evolução, mas não deverá antecipar complexidade desnecessária.

⸻

23. PONTOS QUE EXIGEM DEFINIÇÃO ANTES DA IMPLEMENTAÇÃO

Os seguintes pontos deverão ser definidos antes da construção dos respectivos módulos:

1. Fórmula de cálculo de médias.
2. Critérios de aprovação e reprovação.
3. Regras de recuperação.
4. Critérios de contabilização de frequência.
5. Política de justificativa de faltas.
6. Regras de transferência e documentação.
7. Processo de validação de responsáveis.
8. Regras de suspensão por inadimplência.
9. Limites e composição dos planos comerciais.
10. Política de retenção e exclusão de dados.
11. Regras de publicação e encerramento de períodos avaliativos.
12. Formatos e limites de arquivos enviados.

Essas definições poderão variar conforme a instituição e deverão ser configuradas sem comprometer a integridade da plataforma.

⸻

24. DIRETRIZ FINAL

O NEXVG Educação deverá funcionar como uma plataforma centralizada, segura e multi-institucional.

As regras deste documento devem orientar o desenvolvimento de cada módulo.

O agente de programação não deverá inventar regras acadêmicas, financeiras ou administrativas quando elas não estiverem definidas.

Quando uma decisão de negócio estiver pendente, deverá apresentar a dúvida antes de implementar uma regra definitiva.

Toda alteração aprovada deverá ser refletida na documentação correspondente.

A prioridade é construir uma base confiável, com isolamento entre escolas, integridade acadêmica, segurança dos dados e possibilidade de evolução comercial e tecnológica.