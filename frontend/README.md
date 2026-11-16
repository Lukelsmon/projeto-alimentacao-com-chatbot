Sistema de Gestão de Nutrição e Diário
Bem-vindo à documentação oficial do projeto acadêmico modular voltado à saúde, nutrição e diário pessoal. Este repositório foi estruturado utilizando o conceito de Monorepo, separando estritamente as responsabilidades entre o Frontend e o Backend.

<br>


### Tecnologias Utilizadas
1. **Frontend**
> Framework: Next.js (Utilizando o App Router e arquitetura baseada em pastas app/ sem a pasta src/).

Linguagem: TypeScript (Garantindo tipagem estricta e segurança para o trabalho em equipe).

> Estilização: Tailwind CSS (Para interfaces modernas, responsivas e adaptadas para modo escuro/claro).

2. **Backend**
> Runtime & Framework: Node.js com Express.js (Arquitetura REST modularizada).

Linguagem: JavaScript / Node.js.

**Comunicação**: Camada de serviços dedicada no frontend (api.ts) consumindo rotas assíncronas via fetch.

3. **Banco de Dados & ORM**

Banco de Dados: PostgreSQL (Escolhido por sua robustez relacional e consistência estricta para dados de usuários e diários).

ORM: Prisma 7 (Gerenciador de migrações, mapeamento objeto-relacional e tipagem segura do banco).

Ambiente de Execução: Banco conteinerizado via Docker na porta 5432.

4. Infraestrutura & Ferramentas
Ambiente de Desenvolvimento: GitHub Codespaces (Containers dedicados na nuvem com portas mapeadas).

Controle de Versão: Git (Branch de desenvolvimento principal: base-fullstack).

---

### Como rodar o projeto?

> git clone https://github.com/Lukelsmon/projeto-alimentacao-com-chatbot

> git checkout base-fullstack

> abra dois terminais

> cd backend

> npm install

> Certifique-se de que o container PostgreSQL está rodando na porta 5432
> npx prisma migrate dev --name init

> npm run dev

> cd frontend

> npm install

> Certifique-se de configurar o arquivo .env.local com a URL da API

> npm run dev


|projeto-alimentacao-com-chatbot/
├── backend/
│   ├── prisma/
│   │   ├── migrations/      # Histórico de alterações e migrações do banco
│   │   └── schema.prisma    # Modelagem de dados (Tabelas User e DiaryEntry)
│   ├── src/
│   │   ├── routes/
│   │   │   └── apiRoutes.js # Rotas REST modulares (/status, /diary)
│   │   └── server.js        # Inicialização do Express, middlewares CORS e Prisma Client
│   ├── .env                 # Variáveis de ambiente sensíveis (DATABASE_URL)
│   └── package.json
│
├── frontend/
│   ├── app/
│   │   ├── agenda/          # Módulo de Agenda da aplicação
│   │   ├── chat/            # Módulo de Chat Nutricional
│   │   ├── diary/           # Módulo de Diário Alimentar
│   │   ├── services/
│   │   │   └── api.ts       # Centralizador de requisições HTTP (fetch)
│   │   ├── layout.tsx       # Layout global da aplicação Next.js
│   │   └── page.tsx         # Painel principal com status em tempo real da API
│   ├── .env.local           # Variáveis públicas do Next.js (NEXT_PUBLIC_API_URL)
│   └── package.json
│
└── README.md                # Documentação oficial do projeto