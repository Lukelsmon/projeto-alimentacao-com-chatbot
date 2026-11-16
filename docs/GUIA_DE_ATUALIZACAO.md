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

## Próximos passos do projeto

1. Cadastro e login
2. Menu de objetivos (até 3 escolhas)
3. Agenda ligada ao banco
4. Chatbot com IA real
5. Favoritos, notícias e notificações
6. Modo noturno, PWA e criptografia de dados

**Pendência rápida:**

- Conferir que `frontend/app/chat/page.tsx` não tem a linha `'use int';`, apenas `'use client';`.

**Atenção:** o diário usa um usuário de demonstração, então todos veem as mesmas anotações até o login existir. Não use dados reais de saúde por enquanto.