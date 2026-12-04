# AJUSTES.md — Análise técnica do Sistema de Oficina Mecânica

> Documento de **análise e sugestões**. Nenhum código foi alterado, reescrito ou criado no projeto.
> Data da análise: 04/12/2026.

---

## 1. Introdução e visão geral

### 1.1 O que foi analisado

| Arquivo | Papel |
|---|---|
| Template do painel (HTML/Jinja) | Tela principal: resumo, abas, tabelas, formulários de ordem e veículo |
| `static/script.js` | Abas, filtros, máscaras, prévia do total, avisos |
| `static/style.css` | Tema claro/escuro, layout do painel, responsividade |
| `cadastro.html` | Tela "Criar conta" |
| `login.html` | Tela de login |
| CSS da tela de login (`login.css`) | Estilo do login |

### 1.2 Limitação importante

**O arquivo Python (Flask/SQLite, ex.: `app.py`) não foi fornecido.** Por isso:

- Tudo o que é dito sobre Python, banco e segurança de servidor é **inferido pelos templates** (nomes de rotas, variáveis, filtros e campos).
- Esses itens aparecem como **Risco possível** ou **Verificar**, nunca como defeito confirmado. Quando você revisar o `app.py`, use o checklist da seção 7.

### 1.3 Como ler as classificações

| Classificação | Significado |
|---|---|
| **Problema real** | Observado diretamente nos arquivos fornecidos |
| **Risco possível** | Depende de algo que não está nos arquivos (principalmente o `app.py`) ou de um cenário específico |
| **Sugestão opcional** | Melhoria de qualidade, sem defeito envolvido |

Cada item informa: **Onde**, **Classificação**, **Motivo** e **Benefício**.

### 1.4 Visão geral

O sistema é uma aplicação Flask server-rendered (Jinja) com SQLite, login, cadastro e um painel de ordens de serviço. A base é bem pensada para o tamanho do projeto: poucos arquivos, nenhuma biblioteca externa no front-end, tema claro/escuro e boa preocupação com acessibilidade. As sugestões abaixo são, em sua maioria, refinamentos. Os pontos que merecem mais atenção estão em **segurança** (CSRF e cadastro aberto) e em **consistência visual/acessibilidade** das telas de login e cadastro.

---

## 2. Pontos positivos existentes

- **Tema claro/escuro automático** com variáveis CSS (`:root` + `prefers-color-scheme`), fácil de manter.
- **Abas acessíveis**: `role="tablist/tab/tabpanel"`, `aria-selected`, `aria-controls`, `tabindex` dinâmico e navegação por setas do teclado.
- **Formulário repopulado após erro** (`form.get(...)`) e abertura automática da aba do formulário com erro.
- **Lembrança da aba de destino** após envio (`sessionStorage`), evitando que o usuário "volte" para a aba errada.
- **Fluxo de status controlado** (`status_validos` e `transicoes` vêm do servidor): o select só oferece mudanças permitidas.
- **Prévia do total** (mão de obra + peças) com `aria-live`, usando a mesma regra de leitura de valores do servidor.
- **Máscaras e validações HTML** úteis: placa (antiga e Mercosul), telefone, `inputmode`, `maxlength`, `required`.
- **Formatação pt-BR consistente** de moeda e datas (macro `brl`, filtros `data` e `telefone`).
- **Busca + filtros por status** em JavaScript puro, sem dependências.
- **Estados vazios tratados** (sem ordens, sem veículos, select desabilitado sem veículo cadastrado).
- **Escape automático do Jinja** aplicado a todos os dados exibidos; nenhum uso de `|safe` nos templates.
- **Rolagem horizontal das tabelas** e grades responsivas; campos com fonte herdada (16px), o que evita zoom automático no iOS.
- **Backup em JSON** (`/exportar`) já disponível.
- **Login com `autocomplete` correto** (`username`/`current-password`) e `lang="pt-BR"` nas páginas.
- **Uso de `url_for`** em login e cadastro.

---

## 3. Sugestões por área

### 3.1 Python e Flask

> Baseado apenas no que os templates revelam. Verificar no `app.py`.

**PY-01 — Validar tudo também no servidor**
- **Onde:** rotas `/cadastrar`, `/ordens`, `/ordens/<id>/status`, cadastro e login.
- **Classificação:** Risco possível.
- **Motivo:** `pattern`, `required`, `maxlength` e a máscara em JS podem ser contornados (JS desativado, requisição manual). O próprio `text-transform` da placa é só visual.
- **Benefício:** dados consistentes no banco independentemente do navegador. Conferir: formato e normalização da placa (com/sem hífen, maiúsculas), telefone, valores `>= 0`, tamanho de textos e `veiculo_id` existente.

**PY-02 — Validar a transição de status no servidor**
- **Onde:** rota `/ordens/<id>/status` (formulário em cada linha da tabela).
- **Classificação:** Risco possível.
- **Motivo:** o select só mostra transições válidas, mas uma requisição forjada poderia enviar qualquer valor.
- **Benefício:** garante que o fluxo aberta → em andamento → concluída seja respeitado de fato, e que `data_conclusao` seja preenchida sempre que o status for concluída.

**PY-03 — Garantir que `form` sempre seja enviado ao template**
- **Onde:** o painel usa `'descricao' in form` e `form.get(...)`; o cadastro usa `form.get('usuario', '')`.
- **Classificação:** Risco possível.
- **Motivo:** se alguma rota renderizar esses templates sem passar `form` (por exemplo, no GET), pode ocorrer erro 500.
- **Benefício:** evita erro em tela; um dicionário vazio como padrão resolve.

**PY-04 — URLs fixas no painel vs. `url_for` em login/cadastro**
- **Onde:** painel (`/static/style.css`, `/static/script.js`, `/logout`, `/exportar`, `/ordens`, `/cadastrar`, `/ordens/{{ o.id }}/status`).
- **Classificação:** Problema real (inconsistência de baixo impacto).
- **Motivo:** login e cadastro usam `url_for`; o painel usa caminhos escritos à mão. Se uma rota mudar de nome ou o app for publicado sob um prefixo, os links do painel quebram.
- **Benefício:** um único padrão, mais fácil de manter e à prova de mudança de rotas.

**PY-05 — Textos de status com acento usados como identificadores**
- **Onde:** dicionário `classe` no template, `data-status`, `data-filtro` (JS) e `status_validos` no Python.
- **Classificação:** Sugestão opcional.
- **Motivo:** valores como `concluída` e `em andamento` (com acento e espaço) servem ao mesmo tempo como dado, como chave de CSS e como filtro. Uma divergência de grafia (`concluida`) quebraria cor e filtro sem erro visível.
- **Benefício:** separar um código interno estável (ex.: `concluida`) do rótulo exibido reduz risco de inconsistência.

**PY-06 — Cálculos do painel dentro do template**
- **Onde:** `{% set total/abertas/andamento/concluidas/soma %}` e macro `brl` no início do `<body>`.
- **Classificação:** Sugestão opcional.
- **Motivo:** funciona bem hoje, mas mistura lógica com apresentação. Os filtros `data` e `telefone` já são registrados no Python, então `brl` poderia seguir o mesmo caminho.
- **Benefício:** formatação num só lugar, mais fácil de testar; contagens poderiam vir de uma consulta única. Sem urgência.

**PY-07 — Tratamento de erros e logs**
- **Onde:** app como um todo.
- **Classificação:** Risco possível.
- **Motivo:** não é possível confirmar páginas amigáveis para 404/500, captura de erros do banco (ex.: `sqlite3.IntegrityError`) nem registro de logs.
- **Benefício:** o usuário vê mensagem clara em vez de tela de erro, e você consegue investigar falhas.

**PY-08 — Organização e configuração**
- **Onde:** estrutura geral do projeto.
- **Classificação:** Sugestão opcional.
- **Motivo:** enquanto o projeto for pequeno, um único arquivo é aceitável. Se crescer, separar rotas, acesso ao banco e configuração ajuda. Manter `requirements.txt` e configurações sensíveis (chave secreta) fora do código também é boa prática.
- **Benefício:** manutenção mais simples. Não é preciso adotar frameworks adicionais.

### 3.2 Banco de dados (SQLite)

> O esquema não foi fornecido. Verificar no `app.py`.

**DB-01 — Restrições de integridade**
- **Onde:** criação das tabelas (clientes, veículos, ordens, usuários).
- **Classificação:** Risco possível.
- **Motivo:** o template documenta regras (cliente único por nome + telefone; veículo ligado a cliente; ordem ligada a veículo; status limitado). Se elas existem só no Python, duas requisições simultâneas ou um bug podem violá-las. Pontos a conferir: `UNIQUE` em placa e em usuário, `UNIQUE (nome, telefone)` em clientes, `FOREIGN KEY`, `CHECK` de status e de valores `>= 0`, `NOT NULL` em `valor`.
- **Benefício:** o banco passa a ser a última linha de defesa contra dados inválidos. Observação: no SQLite as chaves estrangeiras só são aplicadas com `PRAGMA foreign_keys = ON` por conexão.

**DB-02 — Valores monetários**
- **Onde:** colunas `valor`, `mao_de_obra`, `pecas`.
- **Classificação:** Risco possível.
- **Motivo:** se forem `REAL` (ponto flutuante), somas podem acumular erros de arredondamento. Além disso, `valor` é derivável de `mao_de_obra + pecas`, e o template trata `mao_de_obra` como possivelmente nula (ordens antigas), o que sugere que houve migração. Duas fontes da mesma informação podem divergir.
- **Benefício:** guardar centavos como inteiros (ou garantir arredondamento em um só ponto) e garantir que `valor = mao_de_obra + pecas` na gravação. O cálculo `sum(attribute='valor')` do painel também falha se algum `valor` for nulo.

**DB-03 — Controle de versão do esquema**
- **Onde:** criação/alteração de tabelas.
- **Classificação:** Sugestão opcional.
- **Motivo:** a existência de ordens sem detalhamento sugere alterações de esquema ao longo do tempo. Um número de versão simples (por exemplo `PRAGMA user_version`) deixa claro qual migração já foi aplicada.
- **Benefício:** atualizações futuras do banco sem perder dados e sem ferramentas extras.

**DB-04 — Conexões e transações**
- **Onde:** funções de acesso ao banco.
- **Classificação:** Risco possível.
- **Motivo:** conferir se toda conexão é fechada (ex.: ao fim da requisição), se cadastros que gravam em mais de uma tabela (cliente + veículo) ocorrem na mesma transação e se as consultas usam parâmetros (`?`) e `row_factory` para acesso por nome.
- **Benefício:** evita bloqueios do arquivo `.db`, registros órfãos e falhas parciais.

**DB-05 — Índices**
- **Onde:** colunas usadas em junções e buscas (`placa`, `veiculo_id`, `status`).
- **Classificação:** Sugestão opcional.
- **Motivo:** irrelevante com poucos registros; passa a importar quando o histórico de ordens crescer.
- **Benefício:** consultas rápidas no futuro com custo mínimo.

**DB-06 — Backup**
- **Onde:** rota `/exportar` e arquivo `.db`.
- **Classificação:** Sugestão opcional.
- **Motivo:** o backup em JSON existe, mas não há (nas telas fornecidas) caminho de restauração, e o arquivo contém nomes e telefones de clientes. Convém manter cópia periódica do `.db` e tratar o JSON baixado como dado pessoal (LGPD).
- **Benefício:** recuperação em caso de falha e menor risco de vazamento.

### 3.3 Login, cadastro e segurança

**SEG-01 — Proteção contra CSRF**
- **Onde:** todos os formulários `POST` (login, cadastro, `/ordens`, `/cadastrar`, `/ordens/<id>/status`).
- **Classificação:** Problema real nos templates (nenhum formulário envia token), com risco dependente do `app.py` (pode haver outra mitigação).
- **Motivo:** sem token, outro site pode induzir um usuário logado a enviar essas requisições sem perceber (criar ordens, alterar status, cadastrar veículos).
- **Benefício:** bloqueia essa classe de ataque. Pode ser feito com a extensão padrão do Flask para isso ou com um token simples guardado na sessão; configurar `SameSite` no cookie de sessão é complemento, não substituto.

**SEG-02 — Cadastro público dá acesso a todos os dados**
- **Onde:** link "Criar conta" em `login.html` + rota de cadastro + rota `/exportar`.
- **Classificação:** Risco possível (a confirmar no `app.py`).
- **Motivo:** se qualquer visitante puder criar uma conta e a conta tiver acesso total, ele consegue ver clientes, telefones, ordens e até baixar o backup completo. Os templates não mostram nenhum conceito de perfil, aprovação ou convite.
- **Benefício:** limitar o cadastro (por exemplo, código de convite, aprovação por administrador ou fechar o cadastro após criar os usuários da oficina) protege dados de clientes. Perfis diferentes (administrador × mecânico) seriam uma evolução futura.

**SEG-03 — Todas as rotas exigem login?**
- **Onde:** `/`, `/ordens`, `/cadastrar`, `/ordens/<id>/status`, `/exportar`.
- **Classificação:** Risco possível.
- **Motivo:** o template exibe o usuário logado, mas não é possível ver se cada rota verifica a sessão. Um esquecimento em `/exportar` seria grave.
- **Benefício:** um único decorador/verificação aplicado a todas as rotas protegidas elimina esse tipo de falha.

**SEG-04 — Armazenamento e regras de senha**
- **Onde:** rotas de cadastro e login.
- **Classificação:** Risco possível.
- **Motivo:** confirmar que a senha é guardada apenas como hash (ex.: `generate_password_hash`/`check_password_hash` do Werkzeug), que o servidor repete as regras de tamanho mínimo e de "senha = confirmação" (o HTML só valida o mínimo de 6 caracteres), e considerar mínimo maior (8+).
- **Benefício:** se o banco vazar, as senhas não ficam expostas; regras não dependem do navegador.

**SEG-05 — Configuração de produção**
- **Onde:** inicialização do Flask.
- **Classificação:** Risco possível.
- **Motivo:** conferir `SECRET_KEY` forte e fora do código, `debug=False` fora do desenvolvimento, cookie de sessão com `HttpOnly`, `SameSite` e (sob HTTPS) `Secure`, e tempo de expiração da sessão.
- **Benefício:** reduz sequestro de sessão e exposição de informações internas.

**SEG-06 — Tentativas de login**
- **Onde:** rota de login.
- **Classificação:** Risco possível.
- **Motivo:** sem limite de tentativas, senhas podem ser testadas à força bruta. Também convém manter mensagem genérica ("usuário ou senha inválidos") para não revelar quais usuários existem.
- **Benefício:** dificulta ataques automatizados. Um atraso crescente ou bloqueio temporário simples já ajuda.

**SEG-07 — Logout por link (GET)**
- **Onde:** `<a href="/logout">Sair</a>` no cabeçalho do painel.
- **Classificação:** Problema real (impacto baixo).
- **Motivo:** ações que alteram estado via GET podem ser disparadas por links/imagens de outros sites (o usuário seria deslogado sem querer). Costuma ser aceitável, mas o ideal é `POST`.
- **Benefício:** comportamento previsível; combina com a proteção CSRF do item SEG-01.

**SEG-08 — Cabeçalhos de segurança e scripts inline**
- **Onde:** respostas do Flask; `onclick` no botão de fechar aviso e `style` inline no link "Sair".
- **Classificação:** Sugestão opcional.
- **Motivo:** cabeçalhos como `X-Content-Type-Options` e `X-Frame-Options` (ou `frame-ancestors`) são simples de adicionar. Se um dia houver Content-Security-Policy restritiva, o JavaScript e o estilo inline precisariam ser movidos para os arquivos estáticos.
- **Benefício:** defesa em profundidade com pouco esforço.

### 3.4 HTML

**HTML-01 — Campos do login sem `<label>`**
- **Onde:** `login.html` (campos `usuario` e `senha`).
- **Classificação:** Problema real (acessibilidade).
- **Motivo:** o `placeholder` desaparece ao digitar e não substitui um rótulo para leitores de tela. Além disso, o placeholder do usuário é "Mecânico", enquanto o cadastro chama o mesmo campo de "Usuário".
- **Benefício:** rótulo permanente (visível ou apenas para leitores de tela, ou `aria-label`) e nome consistente entre login e cadastro.

**HTML-02 — Atributos `autocomplete` no cadastro**
- **Onde:** `cadastro.html` (campos usuário, senha e confirmar).
- **Classificação:** Sugestão opcional.
- **Motivo:** o login já usa `autocomplete`, o cadastro não. Gerenciadores de senha funcionam melhor com `username` e `new-password` indicados.
- **Benefício:** sugestão de senha forte e preenchimento correto; evita que o gerenciador salve a confirmação errada.

**HTML-03 — Mensagens sem papel semântico adequado**
- **Onde:** `<section class="avisos" role="status">` no painel; mensagens de login e cadastro.
- **Classificação:** Sugestão opcional.
- **Motivo:** `role="status"` é indicado para avisos informativos; erros costumam usar `role="alert"` para serem anunciados de imediato. As telas de login e cadastro não definem papel algum.
- **Benefício:** usuários de leitor de tela percebem os erros de formulário.

**HTML-04 — Tabelas**
- **Onde:** `<th>` das duas tabelas.
- **Classificação:** Sugestão opcional.
- **Motivo:** `scope="col"` nos cabeçalhos e um título associado à tabela melhoram a leitura por tecnologias assistivas.
- **Benefício:** acessibilidade com custo mínimo.

**HTML-05 — `<nav role="tablist">`**
- **Onde:** barra de abas.
- **Classificação:** Sugestão opcional.
- **Motivo:** o papel `tablist` substitui a semântica de navegação do `<nav>`. Funciona, mas um contêiner neutro seria mais fiel ao padrão de abas.
- **Benefício:** semântica mais limpa. Baixíssima prioridade.

**HTML-06 — Detalhes de organização do template**
- **Onde:** painel (macro e `{% set %}` dentro do `<body>`, comentários `<!-- -->`, `style="color:#fff"` no link "Sair", texto "Flask + SQLite" no rodapé).
- **Classificação:** Sugestão opcional.
- **Motivo:** macros e variáveis ficam melhor no topo do arquivo (ou em arquivo próprio); comentários HTML vão para o navegador (comentários Jinja `{# #}` não); o estilo inline deveria estar no CSS; a tecnologia do sistema não precisa aparecer ao usuário final.
- **Benefício:** código mais limpo, menos informação exposta.

### 3.5 CSS, design e responsividade

**CSS-01 — Tela de cadastro com visual diferente do login e do painel**
- **Onde:** `cadastro.html` + `style.css`/`login.css`.
- **Classificação:** Problema real (a confirmar visualmente).
- **Motivo:** o cadastro carrega `style.css` (estilo do painel), mas não usa nenhuma das classes de layout (`login-container`, `login-form`, `input-group`, `.btn`, `.cartao`). Resultado provável: conteúdo sem largura máxima, campos de borda a borda e botão sem estilo. Além disso, as mensagens usam `class="{{ categoria }}"` (ex.: `erro`/`sucesso`), mas essas classes não existem nos CSS fornecidos (o painel usa `aviso aviso-<categoria>`), então os avisos aparecem sem destaque.
- **Benefício:** cadastro com a mesma aparência do login (reaproveitando as classes dele) e mensagens visíveis.

**CSS-02 — Contraste insuficiente no tema escuro**
- **Onde:** `.btn`, `.aba[aria-selected="true"]` (`style.css`) e `button[type="submit"]` (login CSS).
- **Classificação:** Problema real (acessibilidade).
- **Motivo:** no tema escuro, `--primaria` é `#818cf8` com texto branco: contraste de cerca de 3:1 (cálculo aproximado), abaixo dos 4,5:1 recomendados para texto desse tamanho. No hover (`#a5b0ff`) fica ainda menor.
- **Benefício:** botões legíveis para todos, especialmente em telas com brilho baixo. Basta usar texto escuro nesses botões no tema escuro, ou uma cor de fundo mais escura.

**CSS-03 — Cartões de resumo desalinhados entre 761px e 960px**
- **Onde:** `.stats` e `.stat-destaque` nas media queries.
- **Classificação:** Problema real (visual, baixo impacto).
- **Motivo:** nessa faixa a grade tem 3 colunas e o cartão de destaque ocupa 3 (`span 3`). Com quatro cartões antes dele, o quarto ("Concluídas") fica sozinho na segunda linha, deixando dois espaços vazios.
- **Benefício:** grade equilibrada (por exemplo, o destaque ocupando duas colunas nessa faixa). Confirmar visualmente.

**CSS-04 — `color-scheme` não declarado**
- **Onde:** `:root` em `style.css` e no CSS do login.
- **Classificação:** Risco possível.
- **Motivo:** sem `color-scheme`, elementos nativos (lista de opções de `select`, barras de rolagem) podem continuar claros no tema escuro, e o texto claro das opções pode ficar ilegível em alguns navegadores.
- **Benefício:** controles nativos acompanham o tema. Testar em Windows/Firefox/Safari.

**CSS-05 — Variáveis duplicadas entre os dois CSS**
- **Onde:** blocos `:root` do `style.css` e do CSS do login.
- **Classificação:** Sugestão opcional.
- **Motivo:** a paleta está copiada nos dois arquivos; mudar uma cor exige editar ambos.
- **Benefício:** identidade visual alterada em um único lugar.

**CSS-06 — CSS sem uso e organização**
- **Onde:** `.grade-2` (e suas regras nas media queries) não aparece nos templates fornecidos; blocos `.abas`, `.acoes-topo`, `.previa` foram adicionados depois das media queries, com uma media query extra no final.
- **Classificação:** Sugestão opcional.
- **Motivo:** restos de uma versão anterior do layout e regras espalhadas dificultam a leitura.
- **Benefício:** arquivo mais curto e previsível (componentes primeiro, media queries agrupadas no fim). Confirmar que `.grade-2` não é usada em outra página antes de remover.

**CSS-07 — Pequenos ajustes de consistência**
- **Onde:** `input:user-invalid` usa `#dc2626` fixo, enquanto o tema tem `--erro`; `.btn` e `.btn-sec` sem estilo de foco próprio; `text-transform` da placa duplica o que o JavaScript já faz.
- **Classificação:** Sugestão opcional.
- **Benefício:** cores sempre ligadas ao tema e foco visível e padronizado.

**CSS-08 — Compatibilidade de navegadores**
- **Onde:** `color-mix()`, `:user-invalid`.
- **Classificação:** Risco possível.
- **Motivo:** recursos recentes; em navegadores/tablets antigos usados na oficina, os efeitos (foco, tom de linhas, borda de erro) simplesmente não aparecem.
- **Benefício:** apenas conferir se o público-alvo usa navegadores atualizados. Se for o caso, nada a fazer.

### 3.6 JavaScript

**JS-01 — Envio automático ao trocar o status**
- **Onde:** `.form-status select` (evento `change` com `submit()`).
- **Classificação:** Problema real (acessibilidade/UX).
- **Motivo:** em alguns navegadores, navegar pelo select com as setas do teclado dispara `change` a cada opção, enviando o formulário e recarregando a página antes de o usuário escolher. Também não há confirmação: marcar como "concluída" tende a ser irreversível, já que a lista de transições costuma deixar de oferecer outras opções.
- **Benefício:** evitar mudanças acidentais. Opções: um botão "Salvar" ao lado do select, ou uma confirmação ao concluir uma ordem.

**JS-02 — Mensagem de lista vazia some indevidamente**
- **Onde:** função `aplicarFiltros` (`linhaVazia.hidden = visiveis > 0 || linhas.length === 0`).
- **Classificação:** Problema real (baixo impacto).
- **Motivo:** quando não existem ordens, a mensagem "Nenhuma ordem aberta ainda." é exibida pelo template, mas ao digitar na busca ou clicar em um filtro o código a esconde, deixando a tabela em branco.
- **Benefício:** mensagem consistente em qualquer situação.

**JS-03 — Padrão de telefone possivelmente ignorado pelo navegador**
- **Onde:** `pattern="[0-9 ()+\-]{10,20}"` no campo de telefone (template).
- **Classificação:** Risco possível (verificar no console do navegador).
- **Motivo:** navegadores atuais interpretam `pattern` com regras estritas, nas quais parênteses dentro de colchetes precisam ser escapados. Se o padrão for considerado inválido, o navegador o ignora silenciosamente (aviso no console) e a validação não ocorre.
- **Benefício:** validação confiável no cliente; de qualquer forma, o servidor deve validar (PY-01).

**JS-04 — Interpretação de valores com ponto**
- **Onde:** `lerValor` (JavaScript) e leitura de valores no servidor.
- **Classificação:** Risco possível.
- **Motivo:** quando não há vírgula, o texto é lido com ponto decimal. Assim, `1.500` (que em português costuma significar mil e quinhentos) vira 1,5 na prévia. Se o servidor tiver regra diferente, o total prévio e o gravado divergem.
- **Benefício:** garantir que cliente e servidor usem exatamente a mesma regra e documentar o formato esperado. Vale testar `1.500`, `1.500,00`, `150,5` e `150.5`.

**JS-05 — Um elemento ausente interrompe o resto do script**
- **Onde:** `getElementById("placa")`, `"telefone"`, `"mao-de-obra"`, `"busca"` etc.
- **Classificação:** Risco possível.
- **Motivo:** hoje o script só é carregado no painel, onde esses elementos existem. Se um deles for removido ou o script for reutilizado em outra página, o primeiro erro impede toda a parte seguinte (inclusive os filtros).
- **Benefício:** robustez futura; basta uma verificação simples antes de usar cada elemento ou dividir por página.

**JS-06 — Busca sem tolerância a acentos**
- **Onde:** `data-texto` (Jinja `lower`) e `aplicarFiltros`.
- **Classificação:** Sugestão opcional.
- **Motivo:** buscar "revisao" não encontra "revisão".
- **Benefício:** busca mais amigável em português.

**JS-07 — Abas: refinamentos de teclado**
- **Onde:** `mostrarAba` e eventos de teclado.
- **Classificação:** Sugestão opcional.
- **Motivo:** o padrão de abas recomenda também as teclas Home/End e que o painel ativo possa receber foco.
- **Benefício:** acessibilidade completa. Baixa prioridade.

**JS-08 — Comentário pendente no código**
- **Onde:** comentário "estudar esta parte de cima, não entendi nada", logo após o bloco das abas.
- **Classificação:** Sugestão opcional.
- **Motivo:** é uma anotação de estudo que ficou no arquivo. Substituir por comentários que expliquem o que o bloco faz ajuda você e quem mantiver o projeto. Veja o **Anexo** com uma explicação do trecho.
- **Benefício:** código mais compreensível.

### 3.7 Experiência do usuário e acessibilidade

**UX-01 — Mensagens de sucesso em vermelho no login**
- **Onde:** `login.html` (`get_flashed_messages()` sem categorias) + CSS `.mensagens p` (cores de erro).
- **Classificação:** Risco possível.
- **Motivo:** se o cadastro der certo e redirecionar para o login com uma mensagem de sucesso, ela será exibida com estilo de erro. O painel já distingue categorias; o login não.
- **Benefício:** feedback coerente (sucesso e erro com cores diferentes), usando o mesmo padrão do painel.

**UX-02 — Filtros e busca se perdem após trocar o status**
- **Onde:** painel (recarregamento completo da página ao trocar status).
- **Classificação:** Problema real (UX).
- **Motivo:** quem filtra por "Abertas" ou busca por uma placa e altera um status volta para a lista completa, sem filtro e sem a posição de rolagem.
- **Benefício:** fluxo mais fluido para quem atualiza várias ordens seguidas. Pode ser resolvido guardando o filtro (como já é feito com a aba) sem tecnologia nova.

**UX-03 — Envio duplicado de formulários**
- **Onde:** formulários "Abrir ordem" e "Cadastrar veículo".
- **Classificação:** Risco possível.
- **Motivo:** um duplo clique pode enviar duas vezes e criar ordens ou veículos duplicados (a placa única no banco evitaria o segundo veículo, mas não a segunda ordem).
- **Benefício:** desabilitar o botão após o primeiro envio evita registros duplicados.

**UX-04 — Avisos de sucesso desaparecem sozinhos**
- **Onde:** `setTimeout` de 6 segundos em `.aviso-sucesso`.
- **Classificação:** Sugestão opcional.
- **Motivo:** quem lê devagar pode perder a mensagem (as de erro permanecem, o que está correto).
- **Benefício:** mais tempo de leitura ou fechamento apenas manual.

**UX-05 — Pequenos detalhes de consistência**
- **Onde:** chips de filtro (só "Todas" mostra contador); cadastro sem opção de mostrar a senha nem aviso imediato de senhas diferentes; seleção de veículo em lista longa.
- **Classificação:** Sugestão opcional.
- **Benefício:** polimento da experiência quando o volume de dados aumentar.

### 3.8 Desempenho

O projeto é leve (CSS e JS pequenos, sem bibliotecas externas, fontes do sistema). Nada crítico foi encontrado.

**PERF-01 — Lista completa de ordens**
- **Onde:** tabela `#tabela-ordens` e contagens do painel.
- **Classificação:** Risco possível (futuro).
- **Motivo:** todas as ordens são carregadas e renderizadas de uma vez, e os filtros rodam no navegador. Com centenas de ordens, a página fica mais pesada.
- **Benefício:** paginação ou limite por período quando o histórico crescer, mantendo as contagens vindo do banco.

**PERF-02 — Cache dos arquivos estáticos**
- **Onde:** `/static/style.css`, `/static/script.js`.
- **Classificação:** Sugestão opcional.
- **Motivo:** após alterações, o navegador pode exibir versão antiga em cache; o inverso (sem cache) refaz o download sempre.
- **Benefício:** um parâmetro de versão na URL resolve atualização sem precisar forçar recarregamento.

---

## 4. Melhorias futuras (opcionais, exigem novas funcionalidades)

> Com base apenas nas telas fornecidas; algumas podem já existir no `app.py`.

- Editar e cancelar ordens; editar veículo e cliente.
- Histórico de mudanças de status (quem alterou e quando).
- Perfis de acesso (administrador × mecânico) e gestão de usuários.
- Impressão ou PDF da ordem de serviço.
- Restauração de backup a partir do arquivo exportado.
- Paginação e filtros por período.
- Testes automatizados para as regras principais (status, valores, placa).
- Orientações de publicação: servidor de produção, HTTPS e rotina de backup.

---

## 5. Prioridades

### Alta

| ID | Assunto | Classificação |
|---|---|---|
| SEG-01 | Proteção CSRF nos formulários POST | Problema real / risco |
| SEG-02 | Cadastro público com acesso total aos dados e ao backup | Risco possível |
| SEG-03 | Todas as rotas (incluindo `/exportar`) exigem login | Risco possível |
| PY-01 / PY-02 | Validação completa no servidor, inclusive transição de status | Risco possível |
| SEG-04 / SEG-05 | Hash de senha, `SECRET_KEY`, `debug`, cookies | Risco possível |
| DB-01 | Restrições de integridade no banco | Risco possível |

### Média

| ID | Assunto | Classificação |
|---|---|---|
| CSS-01 | Visual e mensagens da tela de cadastro | Problema real |
| CSS-02 | Contraste no tema escuro | Problema real |
| JS-01 | Envio automático e sem confirmação no select de status | Problema real |
| HTML-01 | Labels no login e nome do campo | Problema real |
| UX-02 | Filtros perdidos após troca de status | Problema real |
| UX-01 | Mensagem de sucesso com estilo de erro no login | Risco possível |
| UX-03 | Envio duplicado de formulários | Risco possível |
| JS-03 | Padrão de telefone possivelmente ignorado | Risco possível |
| JS-04 | Leitura de valores com ponto (`1.500`) | Risco possível |
| SEG-06 | Limite de tentativas de login | Risco possível |
| DB-02 / DB-04 | Valores monetários e transações | Risco possível |
| PY-07 | Páginas e registro de erros | Risco possível |
| CSS-04 | `color-scheme` | Risco possível |

### Baixa

| ID | Assunto | Classificação |
|---|---|---|
| PY-03 | `form` sempre enviado ao template | Risco possível |
| PY-04 | URLs fixas × `url_for` | Problema real |
| SEG-07 | Logout por GET | Problema real |
| CSS-03 | Grade de resumo entre 761px e 960px | Problema real |
| JS-02 | Mensagem de lista vazia | Problema real |
| JS-05 | Dependência de elementos no script | Risco possível |
| DB-03, DB-05, DB-06 | Versão do esquema, índices, backup | Sugestão opcional |
| PY-05, PY-06, PY-08 | Códigos de status, lógica no template, organização | Sugestão opcional |
| HTML-02 a HTML-06, SEG-08 | Autocomplete, papéis ARIA, tabelas, limpeza do template, cabeçalhos | Sugestão opcional |
| CSS-05 a CSS-08 | Variáveis duplicadas, CSS morto, consistência, compatibilidade | Sugestão opcional |
| JS-06 a JS-08, UX-04, UX-05 | Busca com acentos, teclado das abas, comentário pendente, avisos, detalhes de UX | Sugestão opcional |
| PERF-01, PERF-02 | Paginação futura e cache | Sugestão opcional |

---

## 6. Observação sobre o que **não** foi apontado

Para evitar falsos alertas, os itens abaixo foram verificados e **não** são problemas: escape do Jinja (sem `|safe`), uso de `autocomplete` no login, estado vazio das tabelas, tratamento de `form` repopulado, responsividade básica do painel e navegação por teclado das abas.

---

## 7. Checklist para revisar o `app.py` (não fornecido)

- [ ] Senhas armazenadas como hash e regras de senha validadas no servidor.
- [ ] `SECRET_KEY` fora do código; `debug=False` em produção; cookies de sessão configurados.
- [ ] Todas as rotas protegidas verificam login (inclusive `/exportar`).
- [ ] Cadastro de usuários restrito (ou consciência de que é aberto).
- [ ] Proteção CSRF nos `POST`.
- [ ] Consultas SQL sempre com parâmetros (`?`).
- [ ] `PRAGMA foreign_keys = ON`, `UNIQUE`, `CHECK` e `NOT NULL` no esquema.
- [ ] Validação de placa, telefone, valores, `veiculo_id` e transições de status no servidor.
- [ ] `form` sempre passado aos templates que o usam.
- [ ] Tratamento de erros (404/500, falhas do banco) e conexão fechada ao fim da requisição.

---

## Anexo — Entendendo o bloco das abas (`script.js`)

Explicação do trecho marcado com o comentário "estudar esta parte de cima", apenas como material de estudo:

1. **Listas iniciais.** `abas` guarda os botões das abas, `paineis` guarda as seções de conteúdo e `nomesAbas` guarda os nomes (`ordens`, `nova-ordem`, `novo-veiculo`, `veiculos`), lidos do atributo `data-aba` de cada botão.
2. **`mostrarAba(nome)`** é a função central. Ela faz quatro coisas:
   - se o nome não existir na lista, usa `"ordens"` como padrão;
   - para cada botão, marca `aria-selected` como verdadeiro apenas na aba ativa (isso também controla a cor pelo CSS) e deixa só ela alcançável com a tecla Tab (`tabIndex` 0; as outras ficam em -1);
   - mostra somente o painel cujo `id` seja `"painel-" + nome` e esconde os demais pelo atributo `hidden`;
   - atualiza o endereço com `#nome` (sem recarregar a página), para que o link e o botão "voltar" reflitam a aba.
3. **Cliques.** Cada aba chama `mostrarAba` com o próprio nome ao ser clicada.
4. **Setas do teclado.** Em cada aba, ao pressionar → ou ←, o código calcula o índice da aba vizinha. O operador `%` faz a volta (da última vai para a primeira e vice-versa). `preventDefault()` evita que a página role, e o parâmetro `focar = true` move o foco do teclado para a nova aba.
5. **Por que `i`?** É o índice da aba dentro da lista; cada aba "lembra" a própria posição para saber qual é a vizinha.

Esse padrão (um botão ativo com foco, os demais acessíveis por setas) segue a recomendação de acessibilidade para abas, e é um dos pontos fortes do projeto.

---

*Fim do documento. Nenhuma sugestão acima foi implementada.*
