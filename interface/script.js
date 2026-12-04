const abas = [...document.querySelectorAll('[role="tab"]')];
const paineis = [...document.querySelectorAll('[role="tabpanel"]')];
const nomesAbas = abas.map(a => a.dataset.aba);

function mostrarAba(nome, focar = false) {
    if (!nomesAbas.includes(nome)) nome = "ordens";
    abas.forEach(aba => {
        const ativa = aba.dataset.aba === nome;
        aba.setAttribute("aria-selected", ativa);
        aba.tabIndex = ativa ? 0 : -1;
        if (ativa && focar) aba.focus();
    });
    paineis.forEach(p => { p.hidden = p.id !== "painel-" + nome; });
    history.replaceState(null, "", "#" + nome);
}

abas.forEach((aba, i) => {
    aba.addEventListener("click", () => mostrarAba(aba.dataset.aba));
    // Setas do teclado trocam de aba
    aba.addEventListener("keydown", e => {
        let alvo = null;
        if (e.key === "ArrowRight") alvo = (i + 1) % abas.length;
        if (e.key === "ArrowLeft") alvo = (i - 1 + abas.length) % abas.length;
        if (e.key === "Home") alvo = 0;
        if (e.key === "End") alvo = abas.length - 1;
        if (alvo !== null) { e.preventDefault(); mostrarAba(nomesAbas[alvo], true); }
    });
});
//estudar esta parte de cima, não entendi nada


// Depois de enviar um formulário, a página recarrega: lembra qual aba abrir
document.querySelectorAll("form[data-destino]").forEach(f => {
    f.addEventListener("submit", () => sessionStorage.setItem("aba-destino", f.dataset.destino));
});

// Mantém busca e filtro depois de atualizar o status.
const chaveBusca = "oficina-busca";
const chaveFiltro = "oficina-filtro";
const busca = document.getElementById("busca");
const chips = [...document.querySelectorAll(".chip")];
const linhas = [...document.querySelectorAll("#tabela-ordens tbody tr[data-status]")];
const linhaVazia = document.getElementById("linha-vazia");
let filtroStatus = "";

function normalizarBusca(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function aplicarFiltros() {
    if (!busca || !linhaVazia) return;
    const termo = normalizarBusca(busca.value.trim());
    let visiveis = 0;
    linhas.forEach(l => {
        const texto = normalizarBusca(l.dataset.texto || "");
        const ok = (!filtroStatus || l.dataset.status === filtroStatus)
                && (!termo || texto.includes(termo));
        l.hidden = !ok;
        if (ok) visiveis++;
    });
    // Se a tabela não tem ordens, mantém a mensagem original do template.
    linhaVazia.hidden = linhas.length === 0 ? false : visiveis > 0;
}

if (busca && chips.length && linhaVazia) {
    busca.value = sessionStorage.getItem(chaveBusca) || "";
    filtroStatus = sessionStorage.getItem(chaveFiltro) || "";
    chips.forEach(chip => {
        const ativo = chip.dataset.filtro === filtroStatus;
        chip.classList.toggle("ativo", ativo);
        chip.addEventListener("click", () => {
            chips.forEach(c => c.classList.remove("ativo"));
            chip.classList.add("ativo");
            filtroStatus = chip.dataset.filtro;
            sessionStorage.setItem(chaveFiltro, filtroStatus);
            aplicarFiltros();
        });
    });
    busca.addEventListener("input", () => {
        sessionStorage.setItem(chaveBusca, busca.value);
        aplicarFiltros();
    });
    aplicarFiltros();
}

// ---------- Campos ----------
// Placa sempre em maiúsculas enquanto digita
const placa = document.getElementById("placa");
if (placa) {
    placa.addEventListener("input", () => { placa.value = placa.value.toUpperCase(); });
}

// Telefone com máscara: (47) 99999-1234 ou (47) 3333-4444
const telefone = document.getElementById("telefone");
if (telefone) {
    telefone.addEventListener("input", () => {
        const d = telefone.value.replace(/\D/g, "").slice(0, 11);
        let t = d;
        if (d.length > 10) t = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
        else if (d.length > 6) t = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
        else if (d.length > 2) t = `(${d.slice(0, 2)}) ${d.slice(2)}`;
        telefone.value = t;
    });
}

// Prévia do total (mão de obra + peças), no mesmo formato do servidor
function lerValor(texto) {
    texto = texto.trim().replace(/R\$/g, "").replace(/\s/g, "");
    if (texto.includes(",")) texto = texto.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(texto)) texto = texto.replace(/\./g, "");
    const n = Number(texto);
    return Number.isFinite(n) && n >= 0 ? n : 0;
}
const maoDeObra = document.getElementById("mao-de-obra");
const pecas = document.getElementById("pecas");
const previa = document.getElementById("previa-total");

function atualizarPrevia() {
    if (!maoDeObra || !pecas || !previa) return;
    const total = lerValor(maoDeObra.value) + lerValor(pecas.value);
    previa.textContent = "Total: " + total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
if (maoDeObra && pecas) {
    maoDeObra.addEventListener("input", atualizarPrevia);
    pecas.addEventListener("input", atualizarPrevia);
    atualizarPrevia();
}

// Fechar avisos sem JavaScript inline.
document.querySelectorAll(".fechar-aviso").forEach(botao => {
    botao.addEventListener("click", () => botao.closest(".aviso")?.remove());
});

// Desabilita o botão depois do primeiro envio para evitar duplo clique.
document.querySelectorAll("form[data-destino], .form-status, .form-excluir").forEach(form => {
    form.addEventListener("submit", () => {
        const botao = form.querySelector('button[type="submit"]');
        if (botao) {
            botao.disabled = true;
            botao.textContent = "Enviando...";
        }
    });
});

// Confirma exclusão antes de enviar.
document.querySelectorAll(".form-excluir").forEach(form => {
    form.addEventListener("submit", event => {
        if (!confirm("Tem certeza de que deseja excluir esta ordem?")) {
            event.preventDefault();
            const botao = form.querySelector('button[type="submit"]');
            if (botao) {
                botao.disabled = false;
                botao.textContent = "Excluir";
            }
        }
    });
});

// Qual aba abrir ao carregar: erro de formulário > destino salvo > endereço (#) > ordens
const principal = document.querySelector("main[data-aba-inicial]");
if (principal && abas.length) {
    const doServidor = principal.dataset.abaInicial;
    const destino = sessionStorage.getItem("aba-destino");
    sessionStorage.removeItem("aba-destino");
    mostrarAba(doServidor || destino || location.hash.slice(1) || "ordens");
}
