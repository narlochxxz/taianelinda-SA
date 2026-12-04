
# Devolutiva – Atividade 04 | Produto Final

**Aluna:** Taiane Emanuely Narloch  
**Projeto:** Sistema de Oficina Mecânica

## Evolução do projeto

Taiane, o sistema de gerenciamento da oficina mecânica apresentou melhorias importantes nesta etapa final, especialmente nas operações relacionadas às ordens de serviço, à segurança e à validação das informações.

Um diferencial da sua entrega foi a criação do arquivo CORRECOES_REALIZADAS.md, que permite identificar quais alterações foram realizadas após a revisão técnica.

A inclusão da operação de exclusão das ordens de serviço também representa um avanço importante, pois completa as quatro operações fundamentais do CRUD para essa entidade.

## Pontos positivos

- Integração entre Flask, interface web e SQLite.
- Modelagem relacional de clientes, veículos, ordens de serviço e usuários.
- Utilização de chaves primárias e estrangeiras.
- Implementação das quatro operações CRUD das ordens de serviço.
- Validação de placas no formato antigo e Mercosul.
- Controle das transições de status das ordens.
- Armazenamento de senhas utilizando hash.
- Implementação de proteção CSRF.
- Tratamento de valores monetários no formato brasileiro.
- Interface responsiva com tema claro e escuro.
- Implementação de testes automatizados utilizando assert.
- Registro das correções realizadas após a revisão.

## Pontos que precisam ser aprimorados

### Testes unitários

A função testar_funcoes() apresenta testes interessantes para validar as regras de negócio do sistema.

Entretanto, conforme informado no próprio relatório de correções, esses testes não foram executados no ambiente utilizado.

É necessário instalar as dependências e executar:

python codigo/app.py --testar

Além disso, recomenda-se criar testes específicos para verificar o cadastro de veículos, a abertura de ordens, a alteração de status, a exclusão de registros e a persistência das informações.

Os resultados devem ser registrados para comprovar a qualidade do aplicativo.

### Banco de dados

O banco apresenta uma estrutura coerente com o funcionamento de uma oficina mecânica.

Entretanto, recomenda-se ampliar as restrições de integridade diretamente no banco, evitando valores negativos e situações de ordens inválidas.

Também seria interessante implementar a edição dos dados de clientes e veículos, ampliando as possibilidades de gerenciamento.

### Organização do código

Embora o app.py apresente funções bem identificadas e comentadas, concentra as regras de negócio, autenticação, acesso ao banco e rotas Flask.

Uma evolução interessante seria separar essas responsabilidades em módulos específicos.

### Documentação

O README ainda informa que uma conta administrativa é criada automaticamente e que o cadastro de usuários depende dessa conta.

Na versão atual, essa funcionalidade foi modificada.

É necessário atualizar a documentação para refletir o funcionamento efetivo do aplicativo.

## Avaliação em dupla

O registro das correções realizadas demonstra aproveitamento da revisão técnica e preocupação em solucionar os problemas identificados.

Esse processo contribuiu especialmente para a melhoria da segurança, da organização da interface e das operações CRUD.

## Considerações finais

O sistema apresenta uma proposta coerente com as necessidades de uma oficina mecânica e demonstra evolução nas capacidades de programação, integração com banco de dados e desenvolvimento de interfaces.

O principal ponto de atenção nesta etapa é a comprovação do funcionamento das funcionalidades por meio da execução dos testes e do registro dos resultados.

Continue aprimorando a preocupação com a qualidade do produto, garantindo que as funcionalidades desenvolvidas sejam acompanhadas de testes e documentação atualizada.
