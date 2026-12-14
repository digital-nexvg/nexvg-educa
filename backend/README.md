# Backend NEXVG Educação

Fundação inicial em Node.js, Express, TypeScript e Prisma. Requer Node.js 24.
O schema Prisma contém modelos iniciais de identidade, vínculo, sessão e papel
global. A migração inicial foi gerada para um banco vazio. O backend usa
`DATABASE_URL` para conectar ao PostgreSQL na inicialização. O acesso do
administrador global está em desenvolvimento; cadastro de escolas ainda não
foi implementado.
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

O cliente Prisma é gerado automaticamente antes do build. A migração inicial
usa UUID e deve ser aplicada somente em banco de desenvolvimento vazio após
verificação. Não altere uma migração que já tenha sido aplicada.

## Acesso administrativo em desenvolvimento

Configure `APP_ORIGIN` com a origem HTTPS exata do frontend de desenvolvimento.
As rotas `POST /api/v1/admin/auth/login`, `GET /api/v1/admin/auth/session` e
`POST /api/v1/admin/auth/logout` usam sessão de até oito horas, cookie HttpOnly
e verificação do papel global. O login normaliza o usuário em minúsculas.
Depois de aplicar a migração e executar o build, `npm run admin:provision`
cria o primeiro superadministrador em um terminal interativo. O comando pede
nome, usuário, e-mail e senha de pelo menos oito caracteres sem exibi-la, e recusa criar outro
superadministrador. Não forneça a senha pela linha de comando ou pelo chat.
Após um login bem-sucedido, o contador de tentativas da conta é reiniciado;
os limites continuam aplicáveis a tentativas inválidas e ao tráfego global.
Os demais perfis ainda não possuem autenticação implementada.
Não há ainda recuperação nem alteração de senha, nem auditoria completa.
Essas rotas e o provisionamento exigem revisão e testes antes de produção.

O `npm audit` identificou três alertas de severidade alta na cadeia de
desenvolvimento do Prisma (`effect` via `@prisma/config`). A correção oferecida
pelo npm exige uma troca de versão principal do Prisma e ainda precisa de avaliação.
