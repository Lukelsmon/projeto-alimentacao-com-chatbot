# Guia de Atualização

Passos para quem vai atualizar o projeto depois que a branch `base-fullstack` for incorporada à `main`.

## Antes do `git pull`

Os arquivos `backend/.env` e `backend/node_modules/` saíram do controle de versão. Ao fazer `git pull`, o Git **apaga esses arquivos do seu computador**.

**Copie o conteúdo do seu `backend/.env` para um bloco de notas antes de puxar.**

## O que mudou

- O projeto agora se chama **FoodAgenda**.
- O diário salva no PostgreSQL (por enquanto com um usuário de demonstração).
- Novo arquivo `backend/src/lib/prisma.js`. Importe o Prisma dele e **não crie outro `PrismaClient`**.
- Novas rotas: `GET /api/users/demo`, `GET /api/diary/:userId`. O `POST /api/diary` agora devolve diretamente a anotação criada.
- Os scripts do backend carregam o `.env` automaticamente.

## O que fazer depois do pull

Execute na raiz do projeto.

**1. Atualizar a `main`**

```bash
git checkout main
git pull
```

**2. Recriar o `backend/.env`**

```bash
cat > backend/.env << 'EOF'
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/foodagenda?schema=public"
EOF
```

**3. Instalar as dependências nas duas pastas**

```bash
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

**4. Subir o banco**

```bash
docker run --name foodagenda-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=foodagenda \
  -v foodagenda-data:/var/lib/postgresql/data \
  -p 5432:5432 \
  -d postgres:16
```

Se você já tem um container de banco antigo, apague-o com `docker rm -f <nome>` antes (isso apaga os dados locais) ou use `docker start foodagenda-db` se já for esse.

**5. Criar as tabelas**

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
```

**6. Rodar o projeto**

Siga os passos 3 a 6 do [README](../README.md): backend, porta 4000 pública, `frontend/.env.local` e frontend.

## Se você tem uma branch própria

```bash
git checkout minha-branch
git merge main
```

Se houver conflito em `apiRoutes.js` ou `server.js`, mantenha o padrão novo (Prisma importado de `../lib/prisma`). Se aparecer `backend/node_modules` no conflito, rode `git rm -r --cached backend/node_modules -q`.

## Para quem vai fazer o merge

1. No GitHub, abra um **Pull Request** de `base-fullstack` para `main` e faça o merge.
2. Avise o grupo para copiar o `backend/.env` **antes** do `git pull`.
3. Opcional: adicione `backend/.env.example` com a `DATABASE_URL` de exemplo, para facilitar a configuração.

## Atualização do login e cadastro

Quem já está na `main` com a base full-stack e vai puxar a atualização do login precisa fazer isto depois do `git pull`:

**1. Instalar as novas bibliotecas (`bcryptjs` e `jsonwebtoken`)**

```bash
cd backend && npm install && cd ..
```

**2. Adicionar o `JWT_SECRET` ao `backend/.env`**

```bash
printf '\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" >> backend/.env
```

Sem essa linha, o backend não sobe (`JWT_SECRET não definido`).

**3. Aplicar a nova migração e gerar o Prisma Client**

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
cd ..
```

O `generate` é obrigatório. Sem ele aparece `Unknown argument passwordHash`.

**4. Reiniciar o backend** (`Ctrl+C` e `npm run dev` em `backend`) e conferir se a porta 4000 continua `Public`.

**O que mudou:**

- Novas rotas: `POST /api/auth/register`, `POST /api/auth/login` e `GET /api/auth/me`.
- O diário agora exige login: `GET /api/diary` e `POST /api/diary` usam o token do usuário logado.
- Removida a rota temporária `GET /api/users/demo`. As anotações do usuário de demonstração não aparecem nas contas novas.
- Novas telas: `/login` e `/register`. A tela `/diary` redireciona para o login quando não há sessão.
- Novos arquivos: `backend/src/middleware/auth.js`, `backend/src/routes/authRoutes.js`, `frontend/app/login/page.tsx` e `frontend/app/register/page.tsx`.

Para testar, crie uma conta em `/register`.

## Atualização dos objetivos e da barra de navegação

Quem já está com o login atualizado só precisa fazer o `git pull`. Não há nova migração, nova biblioteca nem nova variável no `.env`. O backend reinicia sozinho (`--watch`), então confira se a porta 4000 continua `Public`.

**O que mudou:**

- Novas rotas protegidas por login: `GET /api/goals` (opções, limite e escolhas do usuário) e `PUT /api/goals` (salva de 1 a 3 objetivos).
- Objetivos oferecidos: Dieta, Ganho de peso, Musculação e Saúde geral. **Dieta e Ganho de peso não podem ser escolhidos juntos.**
- Os textos das opções ficam no backend, em `backend/src/routes/goalRoutes.js`. No banco ficam só as chaves (`DIETA`, `GANHO_DE_PESO`, `MUSCULACAO`, `SAUDE_GERAL`), que o chatbot vai usar.
- Nova tela `/objetivos`.
- A barra de navegação mostra **Entrar** e **Cadastrar** para quem não está logado, e os links principais mais **Sair** para quem está.
- A página inicial (`/`) agora só redireciona: sem login vai para `/login`, com login vai para `/objetivos`.
- O painel de status do backend foi movido para `/status`, sem link na barra. Use-o para diagnosticar `Failed to fetch`.
- Depois de entrar ou cadastrar, o usuário vai para `/objetivos`.

## Próximos passos do projeto

1. Agenda ligada ao banco
2. Chatbot com IA real, usando os objetivos salvos
3. Favoritos, notícias e notificações
4. Modo noturno, PWA e criptografia de dados

**Pendências do login:** limite de tentativas de login e, antes de produção, trocar o token do `localStorage` por cookie `httpOnly`. As telas Agenda e Chatbot ainda não exigem login.