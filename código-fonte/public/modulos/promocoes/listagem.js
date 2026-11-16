/* ===== Listagem de Promoções (JSON Server) ===== */
const API = "http://localhost:3000";

let promocoes = [];

/* --- Utilidades --- */
const el = (id) => document.getElementById(id);
const hojeISO = () => new Date().toISOString().slice(0, 10);

function statusPromo(p) {
    const mapa = {
        "Ativa": { classe: "ativa", texto: "Ativa" },
        "Agendada": { classe: "agendada", texto: "Agendada" },
        "Encerrada": { classe: "encerrada", texto: "Encerrada" }
    };
    if (p.status && mapa[p.status]) return mapa[p.status];

    // Sem status salvo: calcula pelas datas
    const h = hojeISO();
    const inicio = p.periodo?.inicio || "";
    const fim = p.periodo?.fim || "";
    if (h < inicio) return mapa["Agendada"];
    if (h > fim) return mapa["Encerrada"];
    return mapa["Ativa"];
}

function periodoPromo(p) {
    if (!p.periodo?.inicio || !p.periodo?.fim) return "—";
    const [, m1, d1] = p.periodo.inicio.split("-");
    const [, m2, d2] = p.periodo.fim.split("-");
    return m1 === m2 ? `${d1}-${d2}/${m1}` : `${d1}/${m1}-${d2}/${m2}`;
}

function moeda(v) {
    return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function escapar(t) {
    const d = document.createElement("div");
    d.textContent = t ?? "";
    return d.innerHTML;
}

/* --- Dados --- */
async function carregarPromocoes() {
    try {
        const resposta = await fetch(API + "/promocoes");
        if (!resposta.ok) throw new Error();
        promocoes = await resposta.json();
        el("promo-vazio").textContent = "Nenhuma promoção encontrada.";
    } catch (erro) {
        promocoes = [];
        el("promo-vazio").textContent = "Erro ao carregar promoções. Verifique se o JSON Server está rodando.";
    }
    renderizar();
}

async function excluirPromocao(id) {
    try {
        const resposta = await fetch(API + "/promocoes/" + id, { method: "DELETE" });
        if (!resposta.ok) throw new Error();
        await carregarPromocoes();
    } catch (erro) {
        alert("Não foi possível excluir a promoção.");
    }
}

/* --- Renderização --- */
function renderizar() {
    const termo = el("promo-busca").value.trim().toLowerCase();

    const lista = promocoes.filter((p) =>
        !termo ||
        (p.produto || "").toLowerCase().includes(termo) ||
        (p.lote || "").toLowerCase().includes(termo) ||
        statusPromo(p).texto.toLowerCase().includes(termo)
    );

    el("promo-lista").innerHTML = lista.map((p) => {
        const s = statusPromo(p);
        return `
            <tr>
                <td>${escapar(p.produto)}</td>
                <td>${escapar(p.lote || "—")}</td>
                <td>${p.desconto ?? 0}%</td>
                <td>${moeda(p.precoPromocional ?? p.preco)}</td>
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

/* --- Eventos --- */
function iniciarListagemPromocoes() {
    el("promo-cadastrar").addEventListener("click", () => {
        window.location.href = "cadastro.html";
    });

    el("promo-busca").addEventListener("input", renderizar);

    el("promo-atualizar").addEventListener("click", () => {
        el("promo-busca").value = "";
        carregarPromocoes();
    });

    el("promo-lista").addEventListener("click", (e) => {
        const ed = e.target.closest("[data-editar]");
        const ex = e.target.closest("[data-excluir]");

        if (ed) {
            window.location.href = "cadastro.html?id=" + ed.dataset.editar;
        } else if (ex) {
            const p = promocoes.find((x) => String(x.id) === ex.dataset.excluir);
            if (p && confirm(`Excluir a promoção de "${p.produto}"?`)) {
                excluirPromocao(p.id);
            }
        }
    });

    carregarPromocoes();
}

document.addEventListener("DOMContentLoaded", iniciarListagemPromocoes);