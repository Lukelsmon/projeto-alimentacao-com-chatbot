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
- **Tailwind CSS:** biblioteca de estilos para garantir uma interface moderna, responsiva e com suporte nativo ao Modo Noturno.
- **GitHub Codespaces:** ambiente de desenvolvimento em nuvem.

Requer **Node.js 20.6 ou superior** (`node -v`).

## Estrutura do projeto

```
projeto-alimentacao-com-chatbot/
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # Migrações do banco
│   │   └── schema.prisma      # Modelos de dados
│   ├── src/
│   │   ├── lib/prisma.js      # Instância única do Prisma
│   │   ├── middleware/auth.js # Exige login nas rotas protegidas
│   │   ├── routes/
│   │   │   ├── apiRoutes.js
│   │   │   ├── authRoutes.js  # Cadastro, login e /me
│   │   │   └── goalRoutes.js  # Objetivos do usuário (1 a 3 escolhas)
│   │   └── server.js
│   ├── prisma.config.ts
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
│   └── .env.local             # não versionado
│
├── docs/GUIA_DE_ATUALIZACAO.md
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
EOF

cd backend
npm install
npx prisma migrate deploy
npx prisma generate
```

O `JWT_SECRET` assina os tokens de login. Cada pessoa gera o seu (o comando acima já faz isso) e ele **nunca vai para o Git**.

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