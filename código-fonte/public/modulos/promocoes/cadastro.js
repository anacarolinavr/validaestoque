
const url = "http://localhost:3000";

const formulario = document.getElementById("formPromocao");
const selecionarPromocao = document.getElementById("selecionarPromocao");
const produto = document.getElementById("produto");
const descricao = document.getElementById("descricao");
const desconto = document.getElementById("desconto");
const precoOriginal = document.getElementById("precoOriginal");
const precoPromocional = document.getElementById("precoPromocional");
const dataInicio = document.getElementById("dataInicio");
const dataTermino = document.getElementById("dataTermino");
const status = document.getElementById("status");

let idPromocao = null;
let promocaoAtual = null;

async function carregarProdutos() {
    try {
        const resposta = await fetch(url + "/produtos");
        if (!resposta.ok) throw new Error();

        const produtos = await resposta.json();

        produto.innerHTML = '<option value="">Selecione um produto</option>';

        produtos.forEach(function(item) {
            const opcao = document.createElement("option");
            opcao.value = item.id;
            opcao.textContent = item.nome;
            produto.appendChild(opcao);
        });
    } catch (erro) {
        alert("Erro ao carregar produtos. Verifique o JSON Server.");
    }
}

async function carregarPromocoes() {
    try {
        const resposta = await fetch(url + "/promocoes");
        if (!resposta.ok) throw new Error();

        const promocoes = await resposta.json();

        selecionarPromocao.innerHTML =
            '<option value="">Selecione uma promoção</option>';

        promocoes.forEach(function(item) {
            const opcao = document.createElement("option");
            opcao.value = item.id;
            opcao.textContent = item.produto + " - Promoção " + item.id;
            selecionarPromocao.appendChild(opcao);
        });
    } catch (erro) {
        alert("Erro ao carregar promoções. Verifique o JSON Server.");
    }
}

function limparFormulario() {
    formulario.reset();
    selecionarPromocao.value = "";

    idPromocao = null;
    promocaoAtual = null;

    window.history.replaceState({}, "", window.location.pathname);
}

async function carregarPromocao(id) {
    if (!id) {
        alert("Selecione uma promoção para editar.");
        return;
    }

    try {
        const resposta = await fetch(url + "/promocoes/" + id);
        if (!resposta.ok) throw new Error();

        const promocao = await resposta.json();

        idPromocao = promocao.id;
        promocaoAtual = promocao;

        produto.value = promocao.produtoId || "";

        if (!produto.value && promocao.produto) {
            const opcoes = Array.from(produto.options);

            const encontrada = opcoes.find(function(opcao) {
                return opcao.textContent === promocao.produto;
            });

            if (encontrada) {
                produto.value = encontrada.value;
            }
        }

        descricao.value = promocao.descricao || "";
        desconto.value = promocao.desconto ?? "";
        precoOriginal.value = promocao.precoOriginal ?? "";
        precoPromocional.value =
            promocao.precoPromocional ?? promocao.preco ?? "";

        dataInicio.value = promocao.periodo?.inicio || "";
        dataTermino.value = promocao.periodo?.fim || "";
        status.value = promocao.status || "Ativa";

        selecionarPromocao.value = String(id);

        window.history.replaceState(
            {},
            "",
            window.location.pathname + "?id=" + id
        );

    } catch (erro) {
        alert("Não foi possível carregar a promoção.");
    }
}

document.getElementById("btnCadastrar").addEventListener("click", function() {
    limparFormulario();
    produto.focus();
});

document.getElementById("btnEditar").addEventListener("click", function() {
    carregarPromocao(selecionarPromocao.value);
});

document.getElementById("btnCancelar").addEventListener("click", function() {
    limparFormulario();
});

formulario.addEventListener("submit", async function(evento) {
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

    const nomeProduto =
        produto.options[produto.selectedIndex].textContent;

    const dados = {
        produtoId: produto.value,
        produto: nomeProduto,
        descricao: descricao.value,
        desconto: Number(desconto.value),
        precoOriginal: original,
        precoPromocional: promocional,
        preco: promocional,
        periodo: {
            inicio: dataInicio.value,
            fim: dataTermino.value
        },
        status: status.value
    };

    try {
        let resposta;

        if (idPromocao === null) {
            resposta = await fetch(url + "/promocoes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dados)
            });
        } else {
            const dadosAtualizados = {
                ...promocaoAtual,
                ...dados
            };

            resposta = await fetch(url + "/promocoes/" + idPromocao, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dadosAtualizados)
            });
        }

        if (!resposta.ok) throw new Error();

        if (idPromocao === null) {
            alert("Promoção cadastrada com sucesso!");
        } else {
            alert("Promoção atualizada com sucesso!");
        }

        limparFormulario();
        await carregarPromocoes();

    } catch (erro) {
        alert("Não foi possível salvar a promoção.");
    }
});

document.getElementById("btnExcluir").addEventListener("click", async function() {
    const id = selecionarPromocao.value || idPromocao;

    if (!id) {
        alert("Selecione uma promoção para excluir.");
        return;
    }

    if (!confirm("Deseja realmente excluir esta promoção?")) {
        return;
    }

    try {
        const resposta = await fetch(url + "/promocoes/" + id, {
            method: "DELETE"
        });

        if (!resposta.ok) throw new Error();

        alert("Promoção excluída com sucesso!");

        limparFormulario();
        await carregarPromocoes();

    } catch (erro) {
        alert("Não foi possível excluir a promoção.");
    }
});

async function iniciar() {
    await carregarProdutos();
    await carregarPromocoes();

    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    if (id) {
        await carregarPromocao(id);
    }
}

iniciar();
