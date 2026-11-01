
const url = "http://localhost:3000";

const formulario = document.getElementById("formPromocao");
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

        if (!resposta.ok) {
            throw new Error("Erro ao carregar produtos");
        }

        const produtos = await resposta.json();

        produto.innerHTML = '<option value="">Selecione um produto</option>';

        produtos.forEach(function(item) {
            const opcao = document.createElement("option");
            opcao.value = item.id;
            opcao.textContent = item.nome;
            produto.appendChild(opcao);
        });
    } catch (erro) {
        alert("Não foi possível carregar os produtos. Verifique o JSON Server.");
    }
}

function limparFormulario() {
    formulario.reset();
    idPromocao = null;
    promocaoAtual = null;
    status.value = "Ativa";
}

async function carregarPromocao() {
    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    if (id === null) {
        return;
    }

    try {
        const resposta = await fetch(url + "/promocoes/" + id);

        if (!resposta.ok) {
            throw new Error("Promoção não encontrada");
        }

        const promocao = await resposta.json();

        idPromocao = promocao.id;
        promocaoAtual = promocao;

        if (promocao.produtoId) {
            produto.value = promocao.produtoId;
        } else {
            const opcoes = Array.from(produto.options);
            const encontrada = opcoes.find(function(opcao) {
                return opcao.textContent === promocao.produto;
            });

            if (encontrada) {
                produto.value = encontrada.value;
            } else if (promocao.produto) {
                const opcao = document.createElement("option");
                opcao.value = "";
                opcao.textContent = promocao.produto;
                produto.appendChild(opcao);
                produto.selectedIndex = produto.options.length - 1;
            }
        }

        descricao.value = promocao.descricao || "";
        desconto.value = promocao.desconto ?? "";
        precoOriginal.value = promocao.precoOriginal ?? "";
        precoPromocional.value = promocao.precoPromocional ?? promocao.preco ?? "";
        dataInicio.value = promocao.periodo?.inicio || promocao.dataInicio || "";
        dataTermino.value = promocao.periodo?.fim || promocao.dataTermino || "";
        status.value = promocao.status || "Ativa";

    } catch (erro) {
        alert("Não foi possível carregar a promoção.");
    }
}

formulario.addEventListener("submit", async function(evento) {
    evento.preventDefault();

    if (dataTermino.value < dataInicio.value) {
        alert("A data de término não pode ser anterior à data de início.");
        return;
    }

    const preco = Number(precoPromocional.value);
    const original = Number(precoOriginal.value);

    if (preco > original) {
        alert("O preço promocional não pode ser maior que o preço original.");
        return;
    }

    const nomeProduto = produto.options[produto.selectedIndex].textContent;

    const dados = {
        produtoId: produto.value,
        produto: nomeProduto,
        descricao: descricao.value,
        desconto: Number(desconto.value),
        precoOriginal: original,
        precoPromocional: preco,
        preco: preco,
        periodo: {
            inicio: dataInicio.value,
            fim: dataTermino.value
        },
        status: status.value
    };

    if (promocaoAtual) {
        Object.assign(dados, promocaoAtual, dados);
    }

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
            resposta = await fetch(url + "/promocoes/" + idPromocao, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dados)
            });
        }

        if (!resposta.ok) {
            throw new Error("Erro ao salvar promoção");
        }

        alert(idPromocao === null
            ? "Promoção cadastrada com sucesso!"
            : "Promoção atualizada com sucesso!");

        limparFormulario();

    } catch (erro) {
        alert("Não foi possível salvar a promoção. Verifique o JSON Server.");
    }
});

document.getElementById("btnExcluir").addEventListener("click", async function() {
    if (idPromocao === null) {
        alert("Abra uma promoção existente para excluí-la.");
        return;
    }

    if (!confirm("Deseja realmente excluir esta promoção?")) {
        return;
    }

    try {
        const resposta = await fetch(url + "/promocoes/" + idPromocao, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            throw new Error("Erro ao excluir promoção");
        }

        alert("Promoção excluída com sucesso!");
        limparFormulario();

    } catch (erro) {
        alert("Não foi possível excluir a promoção.");
    }
});

document.getElementById("btnCadastrar").addEventListener("click", function() {
    limparFormulario();
    window.history.replaceState({}, "", window.location.pathname);
});

document.getElementById("btnCancelar").addEventListener("click", function() {
    limparFormulario();
});

document.getElementById("btnAtualizar").addEventListener("click", async function() {
    await carregarProdutos();
    await carregarPromocao();
});

async function iniciar() {
    await carregarProdutos();
    await carregarPromocao();
}

iniciar();
