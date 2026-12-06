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
3. Confira que `backend/.env.example` e `frontend/.env.example` estão no repositório. Se o `frontend/.env.example` não aparecer no `git status`, adicione a linha `!.env.example` ao `frontend/.gitignore`, porque o `.gitignore` padrão do Next.js ignora todos os arquivos `.env*`.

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

## Atualização da agenda

Quem já está com a atualização anterior só precisa fazer o `git pull`. Não há nova migração, biblioteca nem variável no `.env` (a tabela `DailyAgenda` já existia). O backend reinicia sozinho (`--watch`), então confira se a porta 4000 continua `Public`.

**O que mudou:**

- Novas rotas protegidas por login: `GET /api/agenda?date=AAAA-MM-DD`, `POST /api/agenda`, `PATCH /api/agenda/:id` (marcar como concluída) e `DELETE /api/agenda/:id`.
- A tela `/agenda` deixou de usar dados de exemplo. Agora mostra um dia por vez, com navegação entre os dias, e permite adicionar, concluir e remover refeições. Cada usuário vê só as suas.
- A tela exige login e redireciona para `/login` sem sessão.
- O `AgendaCard` ganhou o botão **Remover**.
- O dia é guardado como data pura (meia-noite UTC), para o fuso do Brasil não deslocar a refeição de dia.
- Limites: título de até 60 caracteres, descrição de até 300 e 20 refeições por dia.
- Como a agenda já grava na tabela `DailyAgenda`, o chatbot poderá preencher a mesma agenda pela rota `POST /api/agenda`.

## Atualização do chatbot (IA) e confirmação de 18 anos

Quem já está com a atualização da agenda precisa fazer isto depois do `git pull`. Desta vez há **uma nova migração e uma nova configuração no `.env`**.

**1. Criar a conta e a chave da Groq** (cada integrante usa a própria):

- Entre em https://console.groq.com (o plano gratuito não pede cartão de crédito).
- Em https://console.groq.com/settings/data-controls, deixe o **Zero Data Retention** ativado.
- Em https://console.groq.com/keys, crie uma chave. Copie na hora: ela começa com `gsk_` e só aparece uma vez.

**2. Acrescentar duas linhas ao `backend/.env`**, pelo editor:

```
GROQ_API_KEY=cole_a_sua_chave_aqui
GROQ_MODEL=openai/gpt-oss-20b
```

Não use aspas e **nunca** envie a chave em chats, prints ou commits. Uma alternativa é cadastrar os dois nomes em GitHub, Settings, Codespaces, Secrets.

**3. Aplicar a migração e gerar o Prisma Client**

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
cd ..
```

A migração `add_adult_confirmation` cria o campo da confirmação de idade. Sem o `generate` aparece `Unknown argument`.

**4. Reiniciar o backend** (`Ctrl+C` e `npm run dev` em `backend`) e conferir se a porta 4000 continua `Public`. Não há biblioteca nova, porque o backend usa o `fetch` do próprio Node.

**5. Testar a IA**, dentro de `backend`:

```bash
node --env-file=.env scripts/testAI.js ok
```

Deve imprimir o modelo e uma resposta curta em português. Para ver o comportamento de segurança do chatbot em 8 cenários (gravidez, doenças, dieta extrema, menor de idade, transtorno alimentar e outros), rode `node --env-file=.env scripts/testChat.js`, o que leva cerca de 2 minutos.

**O que mudou:**

- Nova rota `POST /api/chat`, com login e maioridade confirmada obrigatórios. Recebe `message` e `history` e devolve `reply`.
- Limites de uso: 5 mensagens por minuto e 60 por dia por usuário, e 8 por minuto no total (a cota gratuita da Groq é pequena e compartilhada). Os valores ficam no topo de `chatRoutes.js`.
- À IA vão somente os objetivos do usuário e a conversa. **O diário nunca é enviado.** O texto das conversas não é registrado nos logs nem salvo no banco.
- Novos arquivos: `backend/src/lib/aiClient.js` (o único arquivo que conhece a Groq), `backend/src/lib/chatPrompt.js` (instruções de segurança), `backend/src/routes/chatRoutes.js` e os scripts `backend/scripts/testAI.js` e `testChat.js`.
- Cadastro com a nova caixa "Confirmo que tenho 18 anos ou mais" (campo `adultConfirmedAt` no usuário). O `POST /api/auth/register` exige `confirmAdult: true`.
- Nova rota `POST /api/auth/confirm-adult` para as contas antigas, que confirmam uma vez ao abrir o chat. O usuário retornado pela API agora traz `adultConfirmed`.
- A tela `/chat` está conectada à IA, com os objetivos no topo, um aviso fixo e o botão "Nova conversa". A conversa fica só na memória da página.

**Limitações conhecidas:** a confirmação de 18 anos é uma autodeclaração, e o modelo de IA não é determinístico, então as regras de segurança reduzem o risco, mas não o eliminam. O histórico da conversa vem do navegador e pode ser forjado. Os limites de uso ficam em memória e zeram quando o backend reinicia.

Se algo falhar, veja "Problemas comuns" no [README](../README.md).

## Próximos passos do projeto

1. Fase 2 do chatbot: sugestões de refeições que o usuário aprova e que entram na agenda
2. Favoritos, notícias e notificações
3. Modo noturno, PWA e criptografia dos dados de saúde

**Pendências:** limite de tentativas de login e, antes de produção, trocar o token do `localStorage` por cookie `httpOnly`.