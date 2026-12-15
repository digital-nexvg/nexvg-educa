05. SEGURANÇA E LGPD — NEXVG EDUCAÇÃO

1. OBJETIVO

Este documento estabelece os requisitos de segurança da informação, proteção de dados pessoais e privacidade do NEXVG Educação.

Seu objetivo é orientar a arquitetura, o desenvolvimento, a operação e a manutenção da plataforma, reduzindo riscos de acesso indevido, vazamento, alteração não autorizada e perda de informações.

A segurança deverá ser considerada em todas as etapas do desenvolvimento.

Este documento estabelece diretrizes técnicas e operacionais. Ele não representa, isoladamente, uma certificação de conformidade legal ou substitui uma avaliação jurídica especializada.

⸻

2. PRINCÍPIOS DE SEGURANÇA

O desenvolvimento deverá seguir os seguintes princípios:

1. Privacidade desde a concepção: considerar a proteção de dados desde o planejamento das funcionalidades.
2. Menor privilégio: cada usuário terá somente as permissões necessárias para suas atividades.
3. Defesa em profundidade: utilizar diferentes camadas de proteção.
4. Isolamento entre instituições: impedir que uma escola acesse informações de outra.
5. Validação no backend: nenhuma regra de segurança dependerá exclusivamente do frontend.
6. Rastreabilidade: operações relevantes deverão possuir registros de auditoria.
7. Minimização de dados: coletar e armazenar somente informações necessárias.
8. Integridade: impedir alterações indevidas em registros acadêmicos.
9. Disponibilidade: proteger os dados contra perda e indisponibilidade.
10. Responsabilidade: definir claramente os papéis e responsabilidades envolvidos no tratamento de dados.

⸻

3. PROTEÇÃO DE DADOS PESSOAIS

A plataforma poderá armazenar informações de:

* Alunos.
* Responsáveis.
* Professores.
* Funcionários.
* Administradores.
* Representantes das instituições.

Essas informações deverão ser tratadas de acordo com a finalidade de cada funcionalidade.

3.1 Minimização

O sistema não deverá solicitar informações apenas porque existe a possibilidade técnica de armazená-las.

Cada campo deverá possuir uma finalidade definida.

Informações pessoais desnecessárias não deverão ser coletadas.

3.2 Dados de menores de idade

Como a plataforma atenderá instituições de ensino fundamental e médio, poderá tratar dados de crianças e adolescentes.

O sistema deverá considerar:

* Proteção reforçada das informações.
* Controle rigoroso de acesso.
* Validação dos vínculos com responsáveis.
* Restrição de exposição de informações pessoais.
* Proteção de documentos e arquivos.
* Transparência sobre o tratamento de dados.
* Princípio do melhor interesse da criança e do adolescente.

O desenvolvimento não deverá utilizar dados reais de alunos como exemplos ou registros de teste.

3.3 Dados sensíveis

O sistema deverá evitar a coleta de dados pessoais sensíveis quando não forem necessários para a finalidade educacional.

Caso uma funcionalidade futura exija esse tipo de informação, deverá existir uma avaliação específica sobre necessidade, finalidade, base legal, acesso, retenção e proteção.

⸻

4. ISOLAMENTO MULTI-TENANT

O isolamento entre instituições é um requisito crítico da plataforma.

4.1 Identificação da instituição

Cada usuário deverá possuir vínculos institucionais válidos.

O contexto da escola deverá ser validado no backend antes de qualquer operação envolvendo dados escolares.

A URL ou identificador da instituição não representa autorização de acesso.

4.2 Validação obrigatória

Toda operação deverá validar:

* Identidade do usuário.
* Sessão ativa.
* Instituição selecionada.
* Vínculo do usuário com a instituição.
* Permissão necessária.
* Relação entre o usuário e o registro solicitado.

4.3 Banco de dados

As entidades pertencentes a uma instituição deverão possuir referência à escola, conforme definido no modelo de dados.

As consultas deverão aplicar o contexto institucional de forma consistente.

O PostgreSQL Row Level Security (RLS) deverá ser avaliado e utilizado como camada adicional de isolamento.

O contexto da instituição deverá ser configurado de forma segura pelo backend, preferencialmente dentro de transações controladas.

O uso de RLS não substitui a autorização no backend.

4.4 Testes de isolamento

Desde as primeiras etapas do desenvolvimento, deverão existir pelo menos duas instituições fictícias para testes.

Os testes deverão verificar que:

* Uma escola não consulta alunos de outra.
* Uma escola não altera notas de outra.
* Um professor não acessa turmas sem vínculo.
* Um responsável não acessa alunos sem vínculo.
* Um usuário não consegue trocar o identificador da escola para obter dados de outra instituição.
* Consultas, alterações e exclusões respeitam o contexto institucional.

Qualquer falha de isolamento deverá impedir a publicação da funcionalidade.

⸻

5. AUTENTICAÇÃO

5.1 Senhas

As senhas deverão ser armazenadas utilizando algoritmo seguro de hash, como Argon2id ou alternativa tecnicamente equivalente.

Nunca armazenar:

* Senhas em texto puro.
* Senhas em arquivos de configuração.
* Senhas em logs.
* Senhas em respostas da API.

5.2 Requisitos de senha

A plataforma deverá possuir política de senhas adequada ao risco.

O comprimento mínimo para novas senhas é de oito caracteres. Os fluxos de
cadastro e alteração de senha deverão aplicar essa regra no backend, inclusive
no provisionamento e na troca inicial do administrador escolar.
Recomenda-se usar senhas mais longas e nunca reutilizar senhas expostas.

Para o primeiro administrador escolar, a senha provisória expira em 48 horas,
exige troca no primeiro acesso e não é retornada pela API. A reemissão é
restrita ao superadministrador e revoga as sessões anteriores. A entrega da
senha deve ocorrer por canal seguro fora da plataforma. RLS e a auditoria de
segurança abrangente continuam pendentes de implementação e validação.

Para novos alunos e responsáveis, a interface gera senhas provisórias
independentes no navegador e as mostra uma única vez à escola para entrega
separada por canal seguro. As senhas são enviadas no pedido de criação ou
reemissão, mas não são devolvidas pela API nem registradas em texto puro.
Expiram em 48 horas, exigem troca e podem ser reemitidas pela escola; a
reemissão revoga sessões anteriores. O vínculo do responsável deve ser validado
pela escola. Os dados e acessos permanecem restritos a testes fictícios.

Deverá considerar:

* Comprimento mínimo.
* Bloqueio de senhas conhecidamente comprometidas, quando viável.
* Proteção contra tentativas automatizadas.
* Recuperação segura.
* Possibilidade de alteração pelo próprio usuário.

5.3 Recuperação de acesso

O processo de recuperação deverá utilizar mecanismo temporário e seguro.

Os links ou códigos de recuperação deverão:

* Possuir validade limitada.
* Ser de uso único.
* Ser invalidados após utilização.
* Não revelar se determinado endereço possui conta cadastrada.
* Não expor informações sensíveis.

5.4 Proteção contra tentativas automatizadas

O sistema deverá implementar limitação de tentativas de autenticação.

Deverá considerar:

* Rate limiting.
* Proteção contra força bruta.
* Monitoramento de tentativas suspeitas.
* Bloqueios temporários quando necessário.

⸻

6. SESSÕES E TOKENS

A autenticação deverá utilizar mecanismos de sessão seguros.

6.1 Cookies

Quando a arquitetura utilizar autenticação baseada em cookies, deverão ser considerados:

* HttpOnly.
* Secure em produção.
* SameSite adequado.
* Expiração controlada.
* Proteção contra CSRF quando aplicável.

6.2 Tokens

Caso sejam utilizados tokens:

* Deverão possuir duração limitada.
* Deverão ser validados no backend.
* Não deverão conter informações pessoais desnecessárias.
* Deverão possuir estratégia segura de renovação e revogação.

Evitar armazenar tokens de longa duração no localStorage.

6.3 Encerramento de sessão

O sistema deverá permitir encerramento de sessão.

Também deverá considerar:

* Expiração por inatividade, conforme política definida.
* Revogação após alteração de credenciais.
* Encerramento de sessões comprometidas.
* Controle de sessões ativas, quando aplicável.

⸻

7. AUTORIZAÇÃO E CONTROLE DE ACESSO

A autorização deverá ser aplicada em todas as rotas e operações protegidas.

7.1 Controle por função

O sistema deverá considerar os papéis definidos no modelo de negócio.

Entretanto, possuir um papel não significa ter acesso irrestrito a todos os registros.

7.2 Controle contextual

As permissões deverão considerar:

* Instituição.
* Papel do usuário.
* Vínculos ativos.
* Turmas atribuídas.
* Disciplinas atribuídas.
* Relação com o aluno.
* Tipo de operação solicitada.

7.3 Exemplos

* Professor somente acessa turmas e disciplinas atribuídas.
* Aluno somente consulta seus próprios dados.
* Responsável somente consulta alunos com vínculo validado.
* Secretaria acessa somente funções administrativas autorizadas.
* Administrador escolar não acessa dados de outras instituições.
* Superadministrador NEXVG não possui acesso automático e irrestrito a informações acadêmicas individuais.

7.4 Negação por padrão

Quando não existir autorização explícita, o acesso deverá ser negado.

⸻

8. SEGURANÇA DA API

Todas as rotas da API deverão aplicar validações de segurança.

8.1 Validação de entrada

Os dados recebidos deverão ser validados no backend.

A validação deverá considerar:

* Tipo.
* Formato.
* Comprimento.
* Campos obrigatórios.
* Valores permitidos.
* Relacionamentos.
* Permissões.
* Contexto institucional.

8.2 Proteção contra injeção

As consultas ao banco deverão utilizar mecanismos seguros de parametrização.

Não concatenar diretamente dados fornecidos pelo usuário em comandos SQL.

Quando utilizar Prisma, respeitar os mecanismos seguros de consulta disponíveis e evitar consultas raw inseguras.

8.3 Respostas

A API não deverá revelar:

* Senhas.
* Hashes.
* Tokens.
* Segredos.
* Dados de outras instituições.
* Detalhes internos desnecessários.
* Informações que facilitem ataques.

8.4 Rate limiting

Rotas sensíveis deverão possuir limites de requisições, especialmente:

* Login.
* Recuperação de senha.
* Convites.
* Uploads.
* Operações administrativas.
* Endpoints públicos.

⸻

9. SEGURANÇA DO FRONTEND

O frontend deverá respeitar as regras de segurança da plataforma.

Diretrizes:

* Não armazenar segredos no código frontend.
* Não confiar em permissões calculadas somente no navegador.
* Não utilizar dados do localStorage como fonte definitiva de autorização.
* Não expor informações desnecessárias.
* Validar e tratar dados antes de exibi-los.
* Evitar renderização insegura de conteúdo fornecido por usuários.
* Proteger rotas e telas como camada complementar, nunca como única barreira de segurança.

A ocultação de botões ou menus não substitui a validação no backend.

⸻

10. ARQUIVOS E DOCUMENTOS

Caso a plataforma permita anexos, deverá existir uma política específica de segurança.

10.1 Upload

Os arquivos deverão possuir:

* Limite de tamanho.
* Tipos permitidos.
* Validação de extensão e conteúdo.
* Nomes internos controlados.
* Verificação de conteúdo malicioso quando tecnicamente viável.

10.2 Armazenamento

Arquivos privados não deverão ser disponibilizados por URLs públicas permanentes.

O acesso deverá ser controlado pelo backend ou por links temporários devidamente autorizados.

10.3 Acesso

O sistema deverá validar:

* Instituição proprietária do arquivo.
* Usuário solicitante.
* Permissão.
* Relação com o registro associado.

Não permitir que a alteração de um identificador de arquivo exponha documentos de outra escola.

⸻

11. AUDITORIA E MONITORAMENTO

Operações relevantes deverão ser registradas.

Exemplos:

* Login e tentativas de autenticação.
* Alteração de permissões.
* Alteração de notas.
* Alteração de frequência.
* Mudanças em matrículas.
* Suspensão de usuários.
* Alterações de configurações.
* Acessos administrativos excepcionais.

Os registros deverão conter informações suficientes para investigação, sem armazenar senhas, tokens ou outros segredos.

11.1 Integridade dos registros

Os registros de auditoria deverão possuir acesso restrito.

Usuários comuns não poderão editar ou apagar esses registros.

11.2 Monitoramento

A operação deverá acompanhar:

* Erros da aplicação.
* Falhas de autenticação.
* Acessos negados.
* Indisponibilidade.
* Consumo de recursos.
* Falhas de banco de dados.
* Eventos suspeitos.

⸻

12. BACKUPS E RECUPERAÇÃO

A plataforma deverá possuir uma estratégia de backup desde a entrada em produção.

12.1 Backups

Os backups deverão:

* Ser realizados periodicamente.
* Possuir acesso restrito.
* Ser armazenados de forma segura.
* Ter retenção definida.
* Ser protegidos contra acesso indevido.

12.2 Recuperação

Não basta gerar backups. Será necessário testar periodicamente a recuperação.

O procedimento deverá documentar:

* Como restaurar o banco.
* Como recuperar arquivos.
* Como validar a integridade dos dados.
* Como reduzir o tempo de indisponibilidade.

12.2.1 Rotina inicial planejada

O administrador NEXVG será responsável por realizar manualmente cópias locais
criptografadas semanalmente, manter até 30 cópias e testar a restauração
mensalmente em ambiente isolado. A chave e a senha devem permanecer protegidas e
separadas da cópia. Uma rotina semanal pode resultar na perda de até uma semana
de alterações, ou mais se uma cópia falhar ou não for realizada.

Esta rotina ainda precisa ser implementada e verificada operacionalmente; uma
cópia manual existente não equivale a backups periódicos. O limite de 30 cópias
refere-se aos backups, não ao prazo de retenção dos cadastros escolares.

O prazo informado para guarda de cadastros e históricos escolares é de 10 anos
após a saída do aluno. A emissão do histórico ou a transferência não deve apagá-lo.
O administrador escolar será responsável pela avaliação de solicitações de
exclusão. As cópias anteriores à exclusão permanecerão até a rotação, e as
exclusões deverão ser reaplicadas após uma restauração.

O registro da saída e dos pedidos para análise está implementado somente em
desenvolvimento. A análise pela NEXVG, a exclusão definitiva, o registro local
criptografado das exclusões e a reaplicação após restauração ainda não estão
implementados. Até sua definição operacional e a validação das demais proteções,
o cadastro de alunos deve ser usado exclusivamente para testes com dados
fictícios, inclusive se disponibilizado no site oficial. O aviso na interface
não impede tecnicamente a inserção de dados reais.

12.3 Ambientes

Desenvolvimento, homologação e produção deverão permanecer separados.

Dados reais de produção não deverão ser copiados para desenvolvimento sem avaliação, autorização e medidas adequadas de proteção.

⸻

13. SEGURANÇA DA INFRAESTRUTURA

A infraestrutura deverá seguir boas práticas de segurança.

13.1 Segredos

Credenciais e chaves deverão ser armazenadas em variáveis de ambiente ou gerenciadores de segredos apropriados.

Nunca deverão ser incluídas diretamente no código-fonte.

13.2 Ambientes

Deverão existir configurações separadas para:

* Desenvolvimento.
* Homologação.
* Produção.

13.3 HTTPS

Todas as comunicações externas deverão utilizar HTTPS.

13.4 Dependências

As dependências deverão ser mantidas atualizadas.

Vulnerabilidades conhecidas deverão ser avaliadas e corrigidas conforme o risco.

13.5 Acesso administrativo

O acesso aos serviços de infraestrutura deverá ser restrito às pessoas autorizadas.

Credenciais administrativas não deverão ser compartilhadas indiscriminadamente.

⸻

14. LGPD E RESPONSABILIDADES

A operação do NEXVG Educação deverá observar a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018) e demais normas aplicáveis.

14.1 Papéis no tratamento

A definição de controlador e operador deverá considerar a operação real de cada tratamento.

A escola poderá atuar como controladora em determinadas atividades acadêmicas, enquanto a NEXVG poderá atuar como operadora ao fornecer a infraestrutura e processar dados conforme suas instruções.

Entretanto, a NEXVG poderá assumir papel de controladora em tratamentos próprios, como gestão comercial, faturamento e relacionamento com clientes.

Essa definição deverá ser avaliada juridicamente e refletida nos contratos e processos.

14.2 Bases legais

O sistema deverá permitir que cada instituição documente as finalidades e bases legais aplicáveis às atividades de tratamento.

O desenvolvimento não deverá presumir que todo tratamento depende de consentimento.

14.3 Crianças e adolescentes

O tratamento de dados de crianças e adolescentes deverá observar as disposições específicas da LGPD e o princípio do melhor interesse.

As escolas e a NEXVG deverão avaliar as responsabilidades de cada parte em relação à transparência, informação aos responsáveis e demais requisitos aplicáveis.

14.4 Direitos dos titulares

A plataforma deverá permitir que os processos operacionais atendam solicitações relacionadas aos direitos dos titulares, conforme aplicável.

Exemplos:

* Confirmação da existência de tratamento.
* Acesso aos dados.
* Correção de informações.
* Informações sobre compartilhamento.
* Solicitações de eliminação ou anonimização, quando cabíveis.
* Demais direitos previstos na legislação.

Esses processos deverão considerar obrigações legais e a necessidade de preservação de registros acadêmicos.

14.5 Contratos

A relação entre NEXVG e instituições deverá possuir documentação contratual adequada.

Os contratos deverão definir, conforme a operação:

* Finalidades do serviço.
* Responsabilidades.
* Instruções de tratamento.
* Medidas de segurança.
* Regras de confidencialidade.
* Suboperadores.
* Procedimentos para incidentes.
* Retenção e devolução de dados.
* Encerramento do contrato.

⸻

15. INCIDENTES DE SEGURANÇA

A operação deverá possuir procedimento para identificar, avaliar, conter e tratar incidentes.

Exemplos:

* Acesso não autorizado.
* Exposição de dados.
* Vazamento de credenciais.
* Perda de informações.
* Alteração indevida de registros.
* Indisponibilidade causada por ataque.

15.1 Procedimento

O processo deverá considerar:

1. Identificação do incidente.
2. Registro inicial.
3. Avaliação do impacto.
4. Contenção.
5. Investigação.
6. Recuperação.
7. Comunicação às partes responsáveis.
8. Documentação das medidas adotadas.

15.2 Comunicação

Deverão existir responsabilidades e prazos contratuais para comunicação entre NEXVG e instituições.

A avaliação sobre comunicação à ANPD e aos titulares deverá seguir a legislação e regulamentação aplicáveis, considerando o papel de cada parte.

⸻

16. PRIVACIDADE POR PADRÃO

As configurações iniciais da plataforma deverão privilegiar a proteção de dados.

Exemplos:

* Perfis com permissões mínimas.
* Dados acadêmicos privados por padrão.
* Comunicados com destinatários definidos.
* Documentos protegidos.
* Acesso de responsáveis condicionado à validação.
* Informações pessoais não expostas publicamente.
* Relatórios restritos a usuários autorizados.

Nenhuma informação acadêmica deverá ser pública por padrão.

⸻

17. TESTES DE SEGURANÇA

A segurança deverá ser testada durante o desenvolvimento.

17.1 Testes obrigatórios

* Tentativa de acesso entre escolas.
* Tentativa de acesso a registros sem permissão.
* Tentativa de consultar dados de outro aluno.
* Tentativa de acessar aluno sem vínculo como responsável.
* Tentativa de alterar notas sem autorização.
* Tentativa de alterar frequência sem autorização.
* Tentativa de utilizar sessão expirada.
* Tentativa de utilizar token inválido ou revogado.
* Tentativa de enviar dados inválidos.
* Tentativa de acessar arquivos de outra instituição.

17.2 Testes automatizados

Sempre que possível, as regras de segurança deverão possuir testes automatizados.

Os testes de isolamento multi-tenant deverão fazer parte da validação de cada módulo que manipule dados escolares.

17.3 Critério de aprovação

Nenhuma funcionalidade que apresente falha crítica de autorização, exposição de dados ou isolamento poderá ser considerada pronta para produção.

⸻

18. REQUISITOS MÍNIMOS PARA PRODUÇÃO

Antes de disponibilizar a plataforma para uma escola real, deverão ser verificados:

* Autenticação segura.
* Autorização no backend.
* Isolamento entre instituições.
* HTTPS.
* Proteção de segredos.
* Hash seguro de senhas.
* Proteção de sessões.
* Validação de entradas.
* Rate limiting em rotas sensíveis.
* Auditoria de operações importantes.
* Backups configurados.
* Recuperação testada.
* Logs sem exposição de dados sensíveis.
* Controle de acesso aos arquivos.
* Separação dos ambientes.
* Testes de segurança.
* Documentação operacional.
* Avaliação das responsabilidades e contratos relacionados à LGPD.

⸻

19. PONTOS QUE EXIGEM DEFINIÇÃO

Antes da entrada em produção, deverão ser definidos:

1. Política de retenção de dados.
2. Prazos de expiração de sessões.
3. Política de senhas.
4. Processo de recuperação de acesso.
5. Política de backup e retenção.
6. Procedimento de resposta a incidentes.
7. Processo de atendimento aos direitos dos titulares.
8. Responsabilidades entre NEXVG e instituições.
9. Política de armazenamento de arquivos.
10. Ferramentas de monitoramento.
11. Processo de revisão de permissões.
12. Procedimento de encerramento de contratos e tratamento dos dados.

⸻

20. DIRETRIZ FINAL

A segurança e a privacidade são requisitos estruturais do NEXVG Educação.

O agente de programação deverá considerar este documento antes de implementar autenticação, autorização, banco de dados, uploads, comunicação, auditoria ou qualquer funcionalidade que manipule dados pessoais.

Nenhuma funcionalidade deverá ser considerada concluída apenas por funcionar visualmente.

Ela também deverá respeitar as regras de autorização, isolamento, integridade e proteção de dados.

O NEXVG Educação deverá ser desenvolvido para proteger as informações das instituições, dos profissionais, dos alunos e de seus responsáveis desde sua primeira versão.