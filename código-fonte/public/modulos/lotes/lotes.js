const listaLotes = document.getElementById("listaLotes");
const mensagem = document.getElementById("mensagem");
const btnAtualizar = document.getElementById("btnAtualizar");
const campoPesquisa = document.getElementById("campoPesquisa");
const btnCadastrar = document.getElementById("btnCadastrar");

let produtosCarregados = [];
let lotesCarregados = [];
let movimentacoesCarregadas = [];

function carregarLotes() {

    Promise.all([
        fetch("/produtos").then(resposta => resposta.json()),
        fetch("/lotes").then(resposta => resposta.json()),
        fetch("/movimentacoes").then(resposta => resposta.json())
    ])
    .then(dados => {

        produtosCarregados = dados[0];
        lotesCarregados = dados[1];
        movimentacoesCarregadas = dados[2];

        mostrarLotes(lotesCarregados);
    })
    .catch(erro => {

        console.log("Erro ao carregar lotes:", erro);

        mensagem.innerHTML = "Erro ao carregar os lotes.";
        mensagem.style.display = "block";
    });
}

function mostrarLotes(lotes) {

    listaLotes.innerHTML = "";

    if (lotes.length === 0) {

        mensagem.innerHTML = "Nenhum lote encontrado";
        mensagem.style.display = "block";
        return;
    }

    mensagem.style.display = "none";

    lotes.forEach(lote => {

        const produto = produtosCarregados.find(
            item => item.id == lote.produtoId
        );

        /*
         * Calcula o estoque atual do lote.
         * Começa com a quantidade cadastrada no lote
         * e desconta as movimentações de saída.
         */

        let estoqueAtual = lote.quantidade;

        const saidasLote = movimentacoesCarregadas.filter(
            movimentacao =>
                movimentacao.loteId == lote.id &&
                movimentacao.tipo == "saida"
        );

        saidasLote.forEach(movimentacao => {
            estoqueAtual = estoqueAtual - movimentacao.quantidade;
        });

        /*
         * Verifica a situação do lote
         * considerando a data de validade.
         */

        const dataAtual = new Date();
        const dataValidade = new Date(lote.dataValidade);

        let status = "";
        let classeStatus = "";

        if (dataValidade < dataAtual) {

            status = "Vencido";
            classeStatus = "status-vencido";

        } else {

            status = "Válido";
            classeStatus = "status-valido";
        }

        /*
         * Formata a data para DD/MM/AAAA
         */

        const partesData = lote.dataValidade.split("-");

        const dataFormatada =
            partesData[2] + "/" +
            partesData[1] + "/" +
            partesData[0];

        /*
         * Cria a linha da tabela
         */

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>
                ${produto ? produto.nome : "-"}
            </td>

            <td>
                ${lote.numeroLote}
            </td>

            <td>
                ${estoqueAtual}
            </td>

            <td>
                ${dataFormatada}
            </td>

            <td>
                <span
                    class="status-lote ${classeStatus}"
                    title="${status}">
                </span>
            </td>

            <td class="acoes-lote">

                <button
                    class="btn-editar"
                    onclick="editarLote(${lote.id})">
                    Editar
                </button>

                <button
                    class="btn-excluir"
                    onclick="excluirLote(${lote.id})">
                    X
                </button>

            </td>
        `;

        listaLotes.appendChild(linha);
    });
}

function editarLote(id) {

    window.location.href = `form.html?id=${id}`;
}

function excluirLote(id) {

    const confirmar = confirm(
        "Deseja realmente excluir este lote?"
    );

    if (!confirmar) {
        return;
    }

    fetch(`/lotes/${id}`, {
        method: "DELETE"
    })
    .then(resposta => {

        if (!resposta.ok) {
            throw new Error("Erro ao excluir lote");
        }

        alert("Lote excluído com sucesso!");

        carregarLotes();
    })
    .catch(erro => {

        console.log("Erro ao excluir lote:", erro);

        alert("Não foi possível excluir o lote.");
    });
}

campoPesquisa.addEventListener("input", function () {

    const textoPesquisa =
        campoPesquisa.value.toLowerCase();

    const lotesFiltrados =
        lotesCarregados.filter(lote => {

            const produto =
                produtosCarregados.find(
                    item => item.id == lote.produtoId
                );

            const nomeProduto =
                produto
                    ? produto.nome.toLowerCase()
                    : "";

            const numeroLote =
                lote.numeroLote.toLowerCase();

            return (
                numeroLote.includes(textoPesquisa) ||
                nomeProduto.includes(textoPesquisa)
            );
        });

    mostrarLotes(lotesFiltrados);
});

btnAtualizar.addEventListener(
    "click",
    carregarLotes
);

btnCadastrar.addEventListener(
    "click",
    function () {

        window.location.href = "form.html";
    }
);

carregarLotes();