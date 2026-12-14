# Backend NEXVG Educação

Fundação inicial em Node.js, Express, TypeScript e Prisma. Requer Node.js 24.
O schema Prisma contém os modelos iniciais `School`, `User` e `Membership`,
incluindo vínculos e restrições de unicidade. Uma migração inicial foi gerada
para um banco vazio, mas ainda não foi aplicada nem testada. O backend usa
`DATABASE_URL` para conectar ao PostgreSQL na inicialização. Ainda não há
autenticação, autorização ou cadastro de escolas.
Os modelos não implementam isolamento de dados por si só e não devem ser usados
com dados reais antes da implementação e validação dessas proteções.

```powershell
cd backend
npm install
npm run dev
```

`GET http://localhost:3001/api/v1/health` verifica apenas se a API responde;
`GET http://localhost:3001/api/v1/ready` consulta o PostgreSQL e retorna 503
se ele estiver indisponível. A porta pode ser definida pela variável `PORT`.

```powershell
npm test
npm run prisma:validate
```

As variáveis são lidas do ambiente do processo; `.env.example` documenta seus
nomes, mas os comandos ainda não carregam um arquivo `.env` automaticamente.
Não registre credenciais no código nem as compartilhe na conversa.

O cliente Prisma é gerado automaticamente antes do build. A conexão e as
migrações precisam ser verificadas no PostgreSQL de desenvolvimento.
A migração inicial ainda precisa ser testada em um banco de desenvolvimento vazio.
O schema inicial usa identificadores CUID, mas o modelo de dados documenta UUID.
Essa divergência precisa ser resolvida antes de aplicar a migração.
Os nomes de usuário dos administradores serão únicos na plataforma. A
normalização de identificadores ainda não foi implementada, e as restrições de
unicidade atuais diferenciam maiúsculas de minúsculas. A autenticação e o
provisionamento inicial seguro também não foram implementados.

O `npm audit` identificou três alertas de severidade alta na cadeia de
desenvolvimento do Prisma (`effect` via `@prisma/config`). A correção oferecida
pelo npm exige uma troca de versão principal do Prisma e ainda precisa de avaliação.
