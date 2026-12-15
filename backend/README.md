# Backend NEXVG Educação

Fundação inicial em Node.js, Express, TypeScript e Prisma. Requer Node.js 24.
O schema Prisma contém modelos iniciais de identidade, vínculo, sessão e papel
global. A migração inicial foi gerada para um banco vazio. O backend usa
`DATABASE_URL` para conectar ao PostgreSQL na inicialização. O acesso do
administrador global e o cadastro inicial de escolas estão implementados.
Os modelos não implementam isolamento de dados por si só e não devem ser usados
com dados reais antes da implementação e validação dessas proteções.

```powershell
cd backend
npm install
npm run dev
```

`GET http://localhost:3001/api/v1/health` verifica apenas se a API responde;
`GET http://localhost:3001/api/v1/ready` verifica o PostgreSQL e retorna 503
se ele estiver indisponível ou não atender aos requisitos de RLS descritos
abaixo. A porta pode ser definida pela variável `PORT`.

```powershell
npm test
npm run prisma:validate
```

As variáveis são lidas do ambiente do processo; `.env.example` documenta seus
nomes, mas os comandos ainda não carregam um arquivo `.env` automaticamente.
Não registre credenciais no código nem as compartilhe na conversa.

O cliente Prisma é gerado automaticamente antes do build. A migração inicial
usa UUID e deve ser aplicada somente em banco de desenvolvimento vazio após
verificação. Não altere uma migração que já tenha sido aplicada.

## Acesso administrativo em desenvolvimento

Configure `APP_ORIGIN` com a origem HTTPS exata do frontend de desenvolvimento.
As rotas `POST /api/v1/admin/auth/login`, `GET /api/v1/admin/auth/session` e
`POST /api/v1/admin/auth/logout` usam sessão de até oito horas, cookie HttpOnly
e verificação do papel global. O login normaliza o usuário em minúsculas.
Depois de aplicar a migração e executar o build, `npm run admin:provision`
cria o primeiro superadministrador em um terminal interativo usando uma
conexão administrativa separada com permissão para criar o papel global.
Não conceda essa permissão à conexão normal da aplicação. O comando pede
nome, usuário, e-mail e senha de pelo menos oito caracteres sem exibi-la, e recusa criar outro
superadministrador. Não forneça a senha pela linha de comando ou pelo chat.
Após um login bem-sucedido, o contador de tentativas da conta é reiniciado;
os limites continuam aplicáveis a tentativas inválidas e ao tráfego global.
Os perfis de secretaria e coordenador ainda não possuem autenticação própria.
Novos alunos e responsáveis recebem contas distintas e senhas temporárias
individuais; a escola valida o vínculo e entrega as senhas por canal seguro.
Cadastros anteriores não recebem contas automaticamente.

O acesso inicial do administrador escolar utiliza vínculo institucional,
senha provisória com validade de 48 horas e troca obrigatória no primeiro
acesso. A NEXVG pode reemitir a senha e revogar as sessões anteriores.
O login inicial aceita um único vínculo ativo de administrador escolar por
usuário; a seleção entre várias escolas ainda não foi implementada.
Execute `ALLOW_DEV_INTEGRATION_TESTS=1 node tests/integration/school-postgres.mjs`
somente no Railway de desenvolvimento, após build e migração, com `DATABASE_URL`
usando o papel restrito e `TEST_ADMIN_DATABASE_URL` usando credencial administrativa
temporária. O teste cria e remove registros fictícios e recusa outros ambientes.
RLS e revisão completa de segurança permanecem pendentes: não utilizar dados reais.
Há uma migração de RLS para `audit_logs`, com contexto local por transação e
teste com papel restrito. A inicialização e a prontidão exigem RLS ativado e
forçado nessa tabela e rejeitam credenciais privilegiadas ou ligadas ao papel
proprietário. A conexão administrativa para migrações deve permanecer separada
da conexão da aplicação. Em desenvolvimento, as tabelas de turmas e professores
também têm RLS; as demais proteções e a revisão de segurança permanecem pendentes.
Antes de aplicar esse código em outro ambiente, configure seu papel restrito e
aplique a migração de RLS usando uma credencial administrativa separada.
O cadastro de turmas e professores foi testado em desenvolvimento com duas
escolas fictícias. As migrações e políticas também foram aplicadas em produção.
O cadastro escolar de alunos possui matrícula gerada automaticamente, turma opcional
e marcação de documentos sem anexos. Dados de saúde e acesso de alunos não estão
incluídos. O dashboard conta alunos, professores e turmas da escola autenticada.
Essa funcionalidade de alunos é destinada somente a testes com dados fictícios;
o uso com dados reais depende da validação das proteções pendentes.
Também é possível registrar saída e solicitações de exclusão para análise, sem
excluir dados. A conferência pela NEXVG e a reaplicação após restauração ainda
não foram implementadas.
As novas tabelas de alunos e matrículas exigem RLS e permissões mínimas no papel
restrito de cada ambiente; a migração deve ser aplicada com credencial administrativa.
Professores recebem senha inicial válida por 48 horas, com troca no primeiro
acesso. A escola pode reemitir a senha e encerrar as sessões anteriores quando
o usuário não tiver outro perfil ou vínculo com outra escola. O cadastro inicial cria
uma nova conta e não associa uma conta já existente a outra escola.
Não há ainda recuperação de senha, alteração voluntária de senha nem auditoria completa.
Essas rotas e o provisionamento exigem revisão e testes antes de produção.

O `npm audit` identificou três alertas de severidade alta na cadeia de
desenvolvimento do Prisma (`effect` via `@prisma/config`). A correção oferecida
pelo npm exige uma troca de versão principal do Prisma e ainda precisa de avaliação.
