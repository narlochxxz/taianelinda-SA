# Correções realizadas

- Proteção CSRF em todas as rotas POST e nos formulários correspondentes.
- Cadastro de contas disponível pela tela de login, sem exigir uma conta administrativa ou usuário padrão.
- Logout alterado para POST.
- Configurações de cookies e cabeçalhos básicos de segurança.
- Exclusão de ordem de serviço adicionada para completar o CRUD.
- Transição de status passou a exigir o botão Salvar, sem envio automático.
- Busca e filtro preservados após atualização da página; busca ignora acentos.
- Mensagem de tabela vazia mantida quando não há ordens.
- Campos do login receberam labels e mensagens passaram a respeitar categorias.
- Cadastro passou a reutilizar o visual do login.
- Correções de contraste, foco, color-scheme e grade responsiva.
- Valores como 1.500 e 1.500,00 passam a ser interpretados como mil e quinhentos.
- O script verifica elementos antes de utilizá-los e evita duplo envio.

O teste automatizado não pôde ser executado neste ambiente porque Flask não está instalado.
Instale as dependências com: `pip install -r requirements.txt`.

- Removida a criação automática de um usuário chamado admin na primeira execução.
