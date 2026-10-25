/* ===== Listagem de Promoções ===== */
const CHAVE_PROMOCOES = "validaestoque_promocoes";

const PROMOCOES_INICIAIS = [
    { id: 1, produto: "Leite integral", lote: "L001", desconto: 20, preco: 4.80,
      inicio: "2026-09-20", fim: "2026-09-25" }
];

let promocoes = carregarPromocoes();
let promoEditandoId = null;

/* --- Dados (trocar por fetch na API/JSON quando a equipe definir) --- */
function carregarPromocoes() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE_PROMOCOES));
        if (Array.isArray(salvo)) return salvo;
    } catch (e) { /* ignora */ }
    return structuredClone(PROMOCOES_INICIAIS);
}
function salvarPromocoes() {
    try { localStorage.setItem(CHAVE_PROMOCOES, JSON.stringify(promocoes)); } catch (e) { /* ignora */ }
}

/* --- Utilidades --- */
const el = (id) => document.getElementById(id);
const hojeISO = () => new Date().toISOString().slice(0, 10);

function statusPromo(p) {
    const h = hojeISO();
    if (h < p.inicio) return { classe: "agendada", texto: "Agendada" };
    if (h > p.fim)    return { classe: "encerrada", texto: "Encerrada" };
    return { classe: "ativa", texto: "Ativa" };
}
function periodoPromo(p) {
    const [, m1, d1] = p.inicio.split("-");
    const [, m2, d2] = p.fim.split("-");
    return m1 === m2 ? `${d1}-${d2}/${m1}` : `${d1}/${m1}-${d2}/${m2}`;
}
function moeda(v) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function escapar(t) {
    const d = document.createElement("div");
    d.textContent = t;
    return d.innerHTML;
}

/* --- Renderização --- */
function renderizar() {
    const termo = el("promo-busca").value.trim().toLowerCase();
    const lista = promocoes.filter((p) =>
        !termo ||
        p.produto.toLowerCase().includes(termo) ||
        p.lote.toLowerCase().includes(termo) ||
        statusPromo(p).texto.toLowerCase().includes(termo)
    );

    el("promo-lista").innerHTML = lista.map((p) => {
        const s = statusPromo(p);
        return `
            <tr>
                <td>${escapar(p.produto)}</td>
                <td>${escapar(p.lote)}</td>
                <td>${p.desconto}%</td>
                <td>${moeda(p.preco)}</td>
                <td>${periodoPromo(p)}</td>
                <td>
                    <div class="promo-status">
                        <span class="promo-bolinha ${s.classe}" aria-hidden="true"></span>
                        <span>${s.texto}</span>
                    </div>
                </td>
                <td class="promo-sem-borda">
                    <button class="promo-acao promo-editar" data-editar="${p.id}">Editar</button>
                    <button class="promo-acao promo-excluir" data-excluir="${p.id}"
                        aria-label="Excluir promoção de ${escapar(p.produto)}">X</button>
                </td>
            </tr>`;
    }).join("");

    el("promo-vazio").hidden = lista.length > 0;
}

/* --- Modal --- */
function abrirModalPromo(p) {
    promoEditandoId = p ? p.id : null;
    el("promo-modal-titulo").textContent = p ? "Editar promoção" : "Cadastrar promoção";
    el("promo-f-produto").value  = p ? p.produto : "";
    el("promo-f-lote").value     = p ? p.lote : "";
    el("promo-f-desconto").value = p ? p.desconto : "";
    el("promo-f-preco").value    = p ? p.preco : "";
    el("promo-f-inicio").value   = p ? p.inicio : hojeISO();
    el("promo-f-fim").value      = p ? p.fim : "";
    el("promo-erro").hidden = true;
    el("promo-modal").showModal();
}

function iniciarListagemPromocoes() {
    el("promo-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const dados = {
            produto: el("promo-f-produto").value.trim(),
            lote: el("promo-f-lote").value.trim().toUpperCase(),
            desconto: Number(el("promo-f-desconto").value),
            preco: Number(el("promo-f-preco").value),
            inicio: el("promo-f-inicio").value,
            fim: el("promo-f-fim").value
        };

        if (dados.fim < dados.inicio) {
            el("promo-erro").textContent = "A data final deve ser igual ou posterior à data de início.";
            el("promo-erro").hidden = false;
            return;
        }

        if (promoEditandoId) {
            promocoes = promocoes.map((p) => (p.id === promoEditandoId ? { ...p, ...dados } : p));
        } else {
            const novoId = promocoes.reduce((m, p) => Math.max(m, p.id), 0) + 1;
            promocoes.push({ id: novoId, ...dados });
        }
        salvarPromocoes();
        el("promo-modal").close();
        renderizar();
    });

    el("promo-cadastrar").addEventListener("click", () => abrirModalPromo(null));
    el("promo-cancelar").addEventListener("click", () => el("promo-modal").close());
    el("promo-busca").addEventListener("input", renderizar);

    el("promo-atualizar").addEventListener("click", () => {
        promocoes = carregarPromocoes();
        el("promo-busca").value = "";
        renderizar();
    });

    el("promo-lista").addEventListener("click", (e) => {
        const ed = e.target.closest("[data-editar]");
        const ex = e.target.closest("[data-excluir]");
        if (ed) {
            abrirModalPromo(promocoes.find((p) => p.id === Number(ed.dataset.editar)));
        } else if (ex) {
            const p = promocoes.find((x) => x.id === Number(ex.dataset.excluir));
            if (confirm(`Excluir a promoção de "${p.produto}" (lote ${p.lote})?`)) {
                promocoes = promocoes.filter((x) => x.id !== p.id);
                salvarPromocoes();
                renderizar();
            }
        }
    });

    renderizar();
}

document.addEventListener("DOMContentLoaded", iniciarListagemPromocoes);