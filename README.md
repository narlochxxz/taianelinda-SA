[!IMPORTANT]
# OFICINA MECÂNICA

**Curso**: Técnico em Desenvolvimento de Sistemas
**Unidade Curricular**: Programação de Aplicativos
**Situação de aprendizagem n°1**: Da ideia ao código
**Autora**:Taiane EManuely Narloch

# O QUE O SISTEMA FAZ?
 
- Login e cadastro de usuários (senhas guardadas com hash; criação de novas contas somente após entrar como administrador)
- Cadastro de veículos; o cliente é criado junto, ou reaproveitado se já existir (mesmo nome e telefone).
- Validação de placa (formato antigo `ABC1234` e Mercosul `ABC1D23`) e de telefone.
- Aberture de ordens de serviço com mão de obra + peças; o total é calculado.
- Acompanhamento de status: `aberta → em andamento → concluída`. Outras mudanças são recusadas.
- Exclusão de ordens de serviço (operação DELETE do CRUD).
- Busca por placa, cliente ou serviço, e filtro por status.
- Painel com quantidade de ordens por situação e valor total.
- Backup de todos os dados em `.json`

# Tecnologias

Python 3.10+, Flask, SQlite, HTML, CSS e JavaScript.

# Como executar 

1. instale o Python 3.10 ou mais novo.
2. (Opcional) Crie um ambiente Virtual:)


```python -m venv venv
venv\Scripts\activate        # Windows  
source venv/bin/activate     # Linux / macOS
```

3. Instale a depencdência:

```pip install flask```

4. Na pasta raiz do projeto, inicie o servidor:

```python codigo/app.py```

5. Abra no navegador:http://127.0.0.1:5000

O banco `banco_de_dados/oficina.db` é criado automaticamente na primeira execução.

# Primeiro acesso

Na primeira execução é criado o usuário `admin`
 - Se a variável `ADMIN_SENHA` estiver definida, ela é a senha
 - se não estiver, uma senha aleatória aparece no **terminal** (uma única vez).

 Também é possível criar outra conta em **criar conta** na tela de login.

 # Variáveis de ambiente (opcionais)


| **Variável** | **Para que serve** |
| --- | --- |
| `ADMIN_SENHA` | Senha do usuário admin na primeira execução |
| `SECRET_KEY` | Chave das sessões (defina em qualquer uso fora do seu computador) |
| `FLASK_DEBUG` | Liga o modo de depuração (somente em desenvolvimento) |
| `COOKIE_SECURE` | Defina `1` quando o sistema estiver publicado com HTTPS |

# Exemplo ( Windowns PowerShell):

```$env:ADMIN_SENHA = "minha-senha"
$env:FLASK_DEBUG = "1"
python codigo/app.py
```

# Como rodar os testes

```python codigo/app.py --testar```

se tudo estiver certo, aparece `Todos os testes passaram`

Os testes cobrem placas, valores, orçamentos, nomes, telefones, datas, usuários, fluxo de status e hash de senha.

# Estrutura do Projeto

```
.
├── README.md
├── documentos/
│   └── SA_INTEGRAL.md
├── codigo/
│   └── app.py              # rotas Flask, regras e acesso ao banco
├── interface/
│   ├── index.html          # tela principal (abas)
│   ├── login.html
│   ├── cadastro.html
│   ├── style.css
│   ├── login.css
│   └── script.js           # abas, filtros, máscaras e prévia do total
└── banco_de_dados/
    ├── estrutura.sql       # tabelas
    └── crud.sql            # comandos de criar, ler, atualizar e apagar
```

# Banco de dados

Tabelas:`clientes, veículos, ordens_servico,` e `usuários`. Um cliente tem vários veículos, e um veículo tem várias ordens de serviço. A estrutura completa está em `banco_de_dados/estrutura.sql`.

## Segurança e criação de usuários

Os formulários POST usam token CSRF. Para criar outros usuários, entre primeiro com a conta `admin` e acesse `/cadastro`. O cadastro público foi restringido para impedir que visitantes criem contas sem autorização.

Em produção, configure uma `SECRET_KEY` longa e aleatória e use `COOKIE_SECURE=1` somente quando o site estiver servido por HTTPS. Não use `FLASK_DEBUG=1` em produção.
