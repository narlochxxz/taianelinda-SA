# Devolutiva formativa — B4 da SA

**Estudante:** Taiane Emanuely Narloch  
**Turma:** Rio Negrinho — Manhã  
**Unidade Curricular:** Programação de Aplicativos  
**Projeto:** Oficina Mecânica  
**Atividade:** Implementação de banco de dados e operações CRUD  
**Referência da revisão:** 02/12/2026  
**Arquivo analisado:** `codigo/app.py`

## O que você já conseguiu desenvolver

Taiane, o banco da oficina passou a ser parte central do fluxo de atendimento.

Em vez de registrar uma ordem de serviço isoladamente, você vinculou clientes, veículos e ordens no SQLite.

Essa organização permite recuperar informações relacionadas e evita que todos os dados precisem ser repetidos em cada atendimento.

Pontos positivos identificados:

- As tabelas `clientes`, `veiculos` e `ordens_servico` representam entidades distintas.
- O cadastro procura clientes pelo telefone e veículos pela placa antes de inserir registros.
- As consultas relacionam veículos, clientes e ordens de serviço.
- O código utiliza parâmetros SQL.
- Existem operações de confirmação e reversão de transações.
- A rota responsável pela alteração da situação da ordem executa `UPDATE`.
- As funcionalidades estão integradas à aplicação Flask.

## Comparação com a devolutiva anterior

### 1. Integração entre formulários e persistência — ATENDIDO

As rotas de cadastro de veículos e ordens utilizam SQL.

### 2. Separação de responsabilidades — PARCIALMENTE ATENDIDO

O código organiza conexões e operações, mas ainda reúne rotas, regras de negócio e persistência.

### 3. Testes — PARCIALMENTE ATENDIDO

Existe uma função denominada `testar_funcoes()`.

Amplie os testes para verificar também as operações realizadas diretamente no SQLite.

## O que precisa ser corrigido

### 4. Completar a quarta operação do CRUD

Não foi identificada uma operação `DELETE` no arquivo analisado.

**Como melhorar:** criar uma ação de exclusão para um registro sem dependências ou implementar uma regra documentada de exclusão lógica.

Caso utilize o cancelamento de ordens, procure explicar a diferença entre cancelar um atendimento e excluir permanentemente um registro.

### 5. Definir mudanças válidas de situação

Uma ordem concluída não deveria retornar automaticamente para uma etapa anterior sem uma regra específica.

**Como melhorar:** centralizar as transições permitidas e verificar a situação atual antes de executar o `UPDATE`.

Por exemplo, uma ordem em atendimento pode avançar para concluída. O retorno de uma ordem concluída exige uma regra própria.

### 6. Proteger os relacionamentos

A exclusão de um cliente ou veículo pode afetar ordens de serviço existentes.

**Como melhorar:** habilitar e testar as chaves estrangeiras do SQLite e definir uma regra que preserve o histórico da oficina.

## Oportunidades de melhoria

Continue separando gradualmente as funções de banco de dados das rotas Flask.

Também vale revisar a utilização de valores monetários, evitando diferenças de arredondamento entre os orçamentos e os registros armazenados.

## Testes recomendados

| Teste | Resultado esperado |
|---|---|
| Cadastrar cliente, veículo e ordem | A listagem apresenta os dados relacionados corretamente |
| Cadastrar a mesma placa novamente | O sistema evita duplicidades indevidas |
| Alterar uma ordem e reiniciar | A nova situação permanece no banco |
| Excluir um veículo com ordem vinculada | O histórico é preservado |
| Tentar uma transição inválida | A operação é rejeitada com mensagem clara |

## Prioridades para a próxima versão

- [ ] Completar a operação de exclusão.
- [ ] Definir as transições permitidas das ordens.
- [ ] Testar os relacionamentos entre tabelas.
- [ ] Separar gradualmente rotas e persistência.
- [ ] Registrar os resultados dos testes.

## Mensagem final

Taiane, a relação entre as tabelas é um dos pontos mais interessantes da sua solução.

Na próxima entrega, procure explicar por que uma ordem precisa estar vinculada a um veículo e como o banco pode evitar registros inconsistentes.

Sua aplicação já apresenta uma boa estrutura de integração. Agora, concentre-se nas situações excepcionais que podem ocorrer durante a utilização de um sistema real de oficina.
