# FoodAgenda

Aplicação full-stack de nutrição e rotina alimentar, com diário de mudanças, agenda de refeições, objetivos pessoais e chatbot nutricional. O projeto é um monorepo, com frontend e backend no mesmo repositório.

## Requisitos Funcionais

1. **Autenticação e Perfil:** cadastro e login de usuários.
2. **Menu de Escolhas do Usuário (até 3 escolhas):** opções como dieta, aumento de peso, musculação, etc., usadas para personalizar as respostas do chatbot.
3. **Chatbot Inteligente:** direcionador de nutrição baseado nas escolhas do usuário e no objetivo selecionado.
4. **Agenda Organizada por Dia:** visualização e planejamento diário das refeições e tarefas.
5. **Diário de Mudanças:** espaço para anotações livres e salvamento de evoluções pessoais.
6. **Sistema de Favoritos:** marcar conteúdos, refeições ou dias prediletos.
7. **Notificações Diárias:** alertas e sugestões personalizadas do que comer.
8. **Agregador de Notícias:** feed atualizado com artigos de médicos e nutricionistas.
9. **Modo Noturno (Dark Mode):** alternância fluida de tema visual.

## Requisitos Não-Funcionais

1. **Privacidade e LGPD:** criptografia de dados de saúde e diário pessoal.
2. **Responsividade:** design Mobile-First.
3. **PWA (Progressive Web App):** suporte a modo offline básico para o diário e agenda.
4. **Feedback visual (UX/UI).**

## Tecnologias

**Linguagem:** JavaScript (o frontend também usa TypeScript).

- **Next.js (Frontend):** utilizado exclusivamente para a camada de visualização (UI/UX), rotas de telas e consumo de dados via requisições HTTP. Roda na porta 3000.
- **Node.js com Express (Backend API):** servidor independente responsável por processar as regras de negócio, rotas da API e autenticação (senhas com bcryptjs e sessão com JWT). Roda na porta 4000.
- **Prisma ORM e PostgreSQL:** camada de banco de dados isolada, gerenciada inteiramente pelo backend. O PostgreSQL 16 roda em um container Docker na porta 5432.
- **API de IA (Groq):** o chatbot usa a API da Groq com o modelo `openai/gpt-oss-20b`, chamada somente pelo backend, com a chave guardada no servidor. O acesso fica isolado em um único arquivo (`aiClient.js`), o que permite trocar de provedor sem refazer o chat.
- **Tailwind CSS:** biblioteca de estilos para garantir uma interface moderna, responsiva e com suporte nativo ao Modo Noturno.
- **GitHub Codespaces:** ambiente de desenvolvimento em nuvem.

Requer **Node.js 20.6 ou superior** (`node -v`).

## Telas do projeto

Capturas de tela da versão em desenvolvimento.

### Entrar e Cadastrar

![Tela de login do FoodAgenda](docs/images/01-login.png)

Porta de entrada do sistema (requisito funcional 1). Quem ainda não está logado vê apenas os botões **Entrar** e **Cadastrar** na barra de navegação, e o site abre direto nesta tela. As senhas são guardadas com hash (bcrypt) e a sessão usa token JWT. O cadastro exige a confirmação de que a pessoa tem 18 anos ou mais (autodeclaração).

### Objetivos

![Tela de objetivos do FoodAgenda](docs/images/02-objetivos.png)

O usuário escolhe de 1 a 3 objetivos entre Dieta, Ganho de peso, Musculação e Saúde geral (requisito funcional 2). Ao atingir o limite de 3, as demais opções são bloqueadas. Dieta e Ganho de peso não podem ser escolhidos juntos, por serem metas opostas. As escolhas ficam salvas no banco de dados e servirão para personalizar as respostas do chatbot. Na captura, 3 de 3 objetivos estão escolhidos e a opção Dieta está bloqueada.

### Agenda

![Tela de agenda do FoodAgenda](docs/images/03-agenda.png)

Planejamento das refeições por dia (requisito funcional 4). O usuário navega entre os dias (Dia anterior, Próximo dia, seletor de data e Hoje), adiciona refeições com título e descrição, marca como concluídas e remove. Cada usuário vê somente a sua agenda.

### Diário

![Tela de diário do FoodAgenda](docs/images/04-diario.png)

Espaço para anotações livres sobre a evolução pessoal (requisito funcional 5). Cada anotação tem título e texto, fica salva no banco de dados e aparece na lista, da mais recente para a mais antiga. A tela mostra o usuário conectado e o botão **Sair**.

### Chatbot

![Tela de chatbot do FoodAgenda](docs/images/05-chatbot.jpg)

Chatbot nutricional conectado à IA (requisito funcional 3). As respostas são personalizadas pelos objetivos que o usuário escolheu e seguem regras de segurança: o assistente não substitui nutricionista nem médico, não monta dietas individuais, encaminha a um profissional em casos de doenças, gravidez e transtornos alimentares e recusa dietas extremas. O chat exige login e a confirmação de 18 anos (contas antigas confirmam uma vez ao abrir a tela), mostra um aviso de que as mensagens são enviadas a um serviço externo, limita o uso por usuário e não salva o histórico: a conversa existe só na página. À IA vão somente os objetivos e a conversa, nunca o diário.

## Estrutura do projeto

```
projeto-alimentacao-com-chatbot/
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # Migrações do banco
│   │   └── schema.prisma      # Modelos de dados
│   ├── src/
│   │   ├── lib/
│   │   │   ├── aiClient.js    # Único ponto de contato com a IA (Groq)
│   │   │   ├── chatPrompt.js  # Instruções de segurança e validação do chat
│   │   │   └── prisma.js      # Instância única do Prisma
│   │   ├── middleware/auth.js # Exige login nas rotas protegidas
│   │   ├── routes/
│   │   │   ├── agendaRoutes.js # Refeições planejadas por dia
│   │   │   ├── apiRoutes.js
│   │   │   ├── authRoutes.js  # Cadastro, login, /me e confirmação de idade
│   │   │   ├── chatRoutes.js  # Chatbot (POST /api/chat)
│   │   │   └── goalRoutes.js  # Objetivos do usuário (1 a 3 escolhas)
│   │   └── server.js
│   ├── prisma.config.ts
│   ├── scripts/               # Testes da IA (testAI.js e testChat.js)
│   ├── .env.example           # Modelo das variáveis de ambiente
│   └── .env                   # não versionado
│
├── frontend/
│   ├── app/
│   │   ├── agenda/
│   │   ├── chat/
│   │   ├── components/
│   │   ├── diary/
│   │   ├── login/
│   │   ├── objetivos/         # Menu de objetivos
│   │   ├── register/
│   │   ├── services/api.ts    # Chamadas HTTP ao backend
│   │   ├── status/            # Painel de status do backend (diagnóstico)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── .env.example           # Modelo das variáveis de ambiente
│   └── .env.local             # não versionado
│
├── docs/
│   ├── GUIA_DE_ATUALIZACAO.md
│   └── images/                # Capturas de tela do projeto
└── README.md
```

## Como rodar o projeto

Use um terminal para cada serviço e execute os comandos a partir da raiz do projeto.

**1. Subir o banco (Docker)**

```bash
docker run --name foodagenda-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=foodagenda \
  -v foodagenda-data:/var/lib/postgresql/data \
  -p 5432:5432 \
  -d postgres:16
```

Se o container já existir, use `docker start foodagenda-db`.

**2. Configurar e preparar o backend**

```bash
cat > backend/.env << EOF
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/foodagenda?schema=public"
JWT_SECRET=$(openssl rand -hex 32)
GROQ_MODEL=openai/gpt-oss-20b
EOF

cd backend
npm install
npx prisma migrate deploy
npx prisma generate
```

O `JWT_SECRET` assina os tokens de login. Cada pessoa gera o seu (o comando acima já faz isso) e ele **nunca vai para o Git**.

**Chave da IA (Groq).** O chatbot precisa de uma chave da Groq, e cada integrante cria a sua:

1. Acesse https://console.groq.com e entre (o plano gratuito não pede cartão de crédito).
2. Em https://console.groq.com/settings/data-controls, deixe o **Zero Data Retention** ativado.
3. Em https://console.groq.com/keys, clique em **Create API Key** e copie a chave. Ela começa com `gsk_` e só aparece uma vez.
4. Abra o `backend/.env` no editor e acrescente a linha `GROQ_API_KEY=` seguida da chave, sem aspas.
5. Teste, dentro de `backend/`: `node --env-file=.env scripts/testAI.js ok`. Deve imprimir o modelo e uma resposta curta.

Nunca cole a chave em chats, prints ou commits. Sem a chave o sistema funciona, mas o chatbot responde que o assistente está indisponível. O plano gratuito tem uma cota pequena (veja a página Limits da conta), compartilhada por toda a organização na Groq.

**3. Rodar o backend** (na pasta `backend`)

```bash
npm run dev
```

Deve aparecer `Servidor Backend iniciado na porta 4000`.

**4. Tornar a porta 4000 pública (Codespaces)**

Na aba **Portas**, clique com o botão direito na porta 4000, depois em **Port Visibility** e em **Public**. Isso precisa ser refeito sempre que o backend reiniciar ou o Codespace for retomado.

**5. Configurar o frontend**

Em Codespaces (digite exatamente assim, sem trocar pelo nome do seu Codespace):

```bash
echo "NEXT_PUBLIC_API_URL=https://${CODESPACE_NAME}-4000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}/api" > frontend/.env.local
```

Rodando localmente:

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:4000/api" > frontend/.env.local
```

**6. Rodar o frontend** (em outro terminal)

```bash
cd frontend
npm install
npm run dev
```

Abra a porta **3000** pela aba Portas. A página inicial redireciona para o login (ou para os objetivos, se já estiver logado). Para conferir se o backend está respondendo, abra `/status`: deve mostrar **Online**. Se mudar o `.env.local`, reinicie o frontend.

### Problemas comuns

- **`Failed to fetch`:** confira se o backend está rodando, se a porta 4000 está **Public** e se o `.env.local` aponta para o Codespace atual.
- **`next: not found`:** rode `npm install` em `frontend/`.
- **Rotas com banco falham:** rode o backend de dentro da pasta `backend/` e confirme que o `.env` existe.
- **`JWT_SECRET não definido`:** falta a linha `JWT_SECRET` no `backend/.env`. Gere com `printf '\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" >> backend/.env`.
- **`Unknown argument` do Prisma:** depois de qualquer mudança no schema, rode `npx prisma generate` e reinicie o backend.
- **`Cannot POST /api/chat`:** o backend está rodando uma versão antiga. Pare (`Ctrl+C`) e rode `npm run dev` de novo dentro de `backend/`.
- **"O assistente está indisponível":** veja no terminal do backend a linha `Falha da IA no chat: <CÓDIGO>`. `AUTH` indica chave errada (`GROQ_API_KEY`), `BAD_REQUEST` indica modelo errado (`GROQ_MODEL`, copie o nome da lista do Playground da Groq) e `NOT_CONFIGURED` indica chave ausente no `.env`.
- **"Muitas mensagens" ou "muitas solicitações":** é o limite de uso por usuário ou a cota gratuita da Groq. Espere alguns segundos e tente de novo.
- **O chat pede a confirmação de 18 anos:** é o esperado para contas criadas antes da exigência. Marque a caixa uma única vez.