# Backend NEXVG Educação

Fundação inicial em Node.js, Express, TypeScript e Prisma. Requer Node.js 24.
O PostgreSQL ainda não foi configurado: não há entidades, migrações, conexão,
autenticação, autorização ou cadastro de escolas implementados.

```powershell
cd backend
npm install
npm run dev
```

`GET http://localhost:3001/api/v1/health` verifica apenas se a API responde;
não verifica o PostgreSQL. A porta pode ser definida pela variável `PORT`.

```powershell
npm test
npm run prisma:validate
```

As variáveis são lidas do ambiente do processo; `.env.example` documenta seus
nomes, mas os comandos ainda não carregam um arquivo `.env` automaticamente.
Não registre credenciais no código nem as compartilhe na conversa.

O cliente Prisma pode ser gerado com `npx prisma generate`; a conexão e as
migrações só poderão ser verificadas quando o PostgreSQL estiver disponível.
O nome de usuário do superadministrador será implementado na fase de
autenticação, após a definição das regras de identificação e provisionamento.

O `npm audit` identificou três alertas de severidade alta na cadeia de
desenvolvimento do Prisma (`effect` via `@prisma/config`). A correção oferecida
pelo npm exige uma troca de versão principal do Prisma e ainda precisa de avaliação.
