/* ===== Cadastro / Edição de Promoções (JSON Server) ===== */
const url = "http://localhost:3000";

const formulario = document.getElementById("formPromocao");
const produto = document.getElementById("produto");
const lote = document.getElementById("lote");
const descricao = document.getElementById("descricao");
const desconto = document.getElementById("desconto");
const precoOriginal = document.getElementById("precoOriginal");
const precoPromocional = document.getElementById("precoPromocional");
const dataInicio = document.getElementById("dataInicio");
const dataTermino = document.getElementById("dataTermino");
const statusPromocao = document.getElementById("status");
const tituloPagina = document.getElementById("tituloPagina");

let idPromocao = null;
let promocaoAtual = null;
let todosLotes = [];

async function carregarProdutos() {
    try {
        const resposta = await fetch(url + "/produtos");
        if (!resposta.ok) throw new Error();

        const produtos = await resposta.json();

        produto.innerHTML = '<option value="">Selecione um produto</option>';

        produtos.forEach(function (item) {
            const opcao = document.createElement("option");
            opcao.value = item.id;
            opcao.textContent = item.nome;
            produto.appendChild(opcao);
        });
    } catch (erro) {
        alert("Erro ao carregar produtos. Verifique o JSON Server.");
    }
}

async function carregarLotes() {
    try {
        const resposta = await fetch(url + "/lotes");
        if (!resposta.ok) throw new Error();
        todosLotes = await resposta.json();
    } catch (erro) {
        todosLotes = [];
    }
}

// Mostra só os lotes do produto escolhido. "selecionado" mantém um lote já salvo.
function atualizarLotes(selecionado) {
    lote.innerHTML = '<option value="">Selecione um lote (opcional)</option>';

    todosLotes
        .filter(function (l) { return String(l.produtoId) === String(produto.value); })
        .forEach(function (l) {
            const opcao = document.createElement("option");
            opcao.value = l.numeroLote;
            opcao.textContent = l.numeroLote;
            lote.appendChild(opcao);
        });

    if (selecionado) {
        const existe = Array.from(lote.options).some(function (o) { return o.value === selecionado; });
        if (!existe) {
            const opcao = document.createElement("option");
            opcao.value = selecionado;
            opcao.textContent = selecionado;
            lote.appendChild(opcao);
        }
        lote.value = selecionado;
    }
}

async function carregarPromocao(id) {
    try {
        const resposta = await fetch(url + "/promocoes/" + id);
        if (!resposta.ok) throw new Error();

        const promocao = await resposta.json();

        idPromocao = promocao.id;
        promocaoAtual = promocao;

        produto.value = promocao.produtoId || "";

        // Fallback: promoções antigas só têm o nome do produto
        if (!produto.value && promocao.produto) {
            const encontrada = Array.from(produto.options).find(function (opcao) {
                return opcao.textContent === promocao.produto;
            });
            if (encontrada) produto.value = encontrada.value;
        }

        atualizarLotes(promocao.lote || "");

        descricao.value = promocao.descricao || "";
        desconto.value = promocao.desconto ?? "";
        precoOriginal.value = promocao.precoOriginal ?? "";
        precoPromocional.value = promocao.precoPromocional ?? promocao.preco ?? "";
        dataInicio.value = promocao.periodo?.inicio || "";
        dataTermino.value = promocao.periodo?.fim || "";
        statusPromocao.value = promocao.status || "Ativa";

        tituloPagina.textContent = "Editar promoção";
        document.title = "Editar Promoção - ValidaEstoque";
    } catch (erro) {
        alert("Não foi possível carregar a promoção.");
        window.location.href = "index.html";
    }
}

produto.addEventListener("change", function () {
    atualizarLotes("");
});

document.getElementById("btnCancelar").addEventListener("click", function () {
    window.location.href = "index.html";
});

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    if (dataTermino.value < dataInicio.value) {
        alert("A data de término não pode ser anterior à data de início.");
        return;
    }

    const original = Number(precoOriginal.value);
    const promocional = Number(precoPromocional.value);

    if (promocional > original) {
        alert("O preço promocional não pode ser maior que o preço original.");
        return;
    }

    const nomeProduto = produto.options[produto.selectedIndex].textContent;

    const dados = {
        produtoId: produto.value,
        produto: nomeProduto,
        lote: lote.value,
        descricao: descricao.value,
        desconto: Number(desconto.value),
        precoOriginal: original,
        precoPromocional: promocional,
        preco: promocional,
        periodo: {
            inicio: dataInicio.value,
            fim: dataTermino.value
        },
        status: statusPromocao.value
    };

    try {
        let resposta;

        if (idPromocao === null) {
            resposta = await fetch(url + "/promocoes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
        } else {
            resposta = await fetch(url + "/promocoes/" + idPromocao, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...promocaoAtual, ...dados })
            });
        }

        if (!resposta.ok) throw new Error();

        alert(idPromocao === null
            ? "Promoção cadastrada com sucesso!"
            : "Promoção atualizada com sucesso!");

        window.location.href = "index.html";
    } catch (erro) {
        alert("Não foi possível salvar a promoção.");
    }
});

async function iniciar() {
    await Promise.all([carregarProdutos(), carregarLotes()]);

    const id = new URLSearchParams(window.location.search).get("id");
    if (id) await carregarPromocao(id);
}

iniciar();