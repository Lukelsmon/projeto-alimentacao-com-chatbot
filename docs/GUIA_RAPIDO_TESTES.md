# Guia rápido de testes manuais — FoodAgenda

Este roteiro ajuda a validar as funções principais do sistema durante o desenvolvimento e antes de uma demonstração.

## Preparação

1. Inicie o PostgreSQL e confirme que o backend está conectado ao banco.
2. Configure as variáveis de ambiente conforme o README.
3. Inicie o backend e o frontend em terminais separados.
4. Abra o endereço do frontend no navegador.

## Roteiro de testes

- [ ] **Cadastro:** criar uma conta com e-mail válido.
- [ ] **Login:** sair da conta e entrar novamente.
- [ ] **Objetivos:** selecionar de um a três objetivos e conferir se permanecem salvos.
- [ ] **Agenda:** cadastrar uma refeição e verificar se aparece na data correta.
- [ ] **Conclusão:** marcar uma refeição como concluída.
- [ ] **Remoção:** excluir uma refeição de teste.
- [ ] **Diário:** criar uma anotação e verificar se continua disponível após atualizar a página.
- [ ] **Chatbot:** enviar uma pergunta geral sobre alimentação.
- [ ] **Isolamento de contas:** verificar que uma conta não acessa os dados de outra.

## Registro de problemas

Para cada problema encontrado, anote:
- Tela ou funcionalidade;
- Passos para reproduzir;
- Resultado esperado;
- Resultado observado;
- Mensagem de erro, se houver.

> Utilize dados fictícios durante os testes. O chatbot é informativo e não substitui orientação profissional.

Este documento é um roteiro de validação manual. Os itens devem ser marcados somente depois de testados.
