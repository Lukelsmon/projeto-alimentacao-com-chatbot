# Segurança e privacidade — FoodAgenda

O FoodAgenda possui funcionalidades relacionadas à alimentação e à rotina pessoal. Por isso, a proteção das informações dos usuários é uma preocupação importante durante o desenvolvimento.

## Autenticação

- Cadastro e login de usuários.
- Senhas armazenadas utilizando hash com bcryptjs.
- Autenticação baseada em tokens JWT.
- Rotas protegidas por middleware de autenticação.

## Proteção das informações

- Cada usuário deve acessar somente seus próprios registros.
- O diário pessoal não deve ser compartilhado com o chatbot.
- Informações confidenciais não devem ser armazenadas no repositório.
- Arquivos `.env` devem permanecer fora do controle de versão.

## Integração com inteligência artificial

O chatbot utiliza a API da Groq por meio do backend.

A chave de acesso deve permanecer armazenada no servidor, nunca no frontend.

As conversas são enviadas ao serviço externo para processamento, conforme informado ao usuário pela aplicação.

## Limitações do chatbot

O assistente oferece informações gerais sobre alimentação, mas:

- Não substitui nutricionistas ou médicos.
- Não deve elaborar dietas individuais.
- Deve encaminhar situações de saúde específicas para profissionais.
- Deve evitar recomendações de dietas extremas.

## Melhorias futuras

- Revisar continuamente as práticas de proteção de dados.
- Avaliar mecanismos adicionais de segurança.
- Documentar os procedimentos de tratamento e armazenamento de informações.
- Verificar os requisitos aplicáveis da LGPD.

**Importante:** este documento descreve medidas e objetivos de segurança do projeto, não representa uma certificação de conformidade com a LGPD.
