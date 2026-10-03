const listaLotes = document.getElementById("listaLotes");
const mensagem = document.getElementById("mensagem");
const btnAtualizar = document.getElementById("btnAtualizar");
const btnCadastrar = document.getElementById("btnCadastrar");
const campoPesquisa = document.getElementById("campoPesquisa");

let lotesCarregados = [];
let produtosCarregados = [];


/* Carrega os lotes e produtos */

function carregarLotes() {

    Promise.all([
        fetch("/lotes").then(resposta => resposta.json()),
        fetch("/produtos").then(resposta => resposta.json())
    ])
    .then(dados => {

        lotesCarregados = dados[0];
        produtosCarregados = dados[1];

        mostrarLotes(lotesCarregados);
    })
    .catch(erro => {

        console.log("Erro ao carregar lotes:", erro);

        mensagem.innerHTML = "Erro ao carregar os lotes.";
        mensagem.style.display = "block";
    });
}


/* Mostra os lotes na tabela */

function mostrarLotes(lotes) {

    listaLotes.innerHTML = "";

    if (lotes.length === 0) {

        mensagem.innerHTML = "Nenhum lote encontrado";
        mensagem.style.display = "block";

        return;
    }

    mensagem.style.display = "none";


    lotes.forEach(lote => {

        /* Procura o produto correspondente ao lote */

        const produto = produtosCarregados.find(
            item => item.id == lote.produtoId
        );


        /* Verifica se o lote está vencido */

        const dataAtual = new Date();

        const dataVencimento = new Date(
            lote.dataValidade + "T00:00:00"
        );

        let classeStatus = "status-valido";

        if (dataVencimento < dataAtual) {
            classeStatus = "status-vencido";
        }


        /* Formata a data */

        const vencimentoFormatado =
            dataVencimento.toLocaleDateString("pt-BR");


        /* Cria a linha da tabela */

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${produto ? produto.nome : "-"}</td>

            <td>${lote.numerolote}</td>

            <td>${lote.quantidade}</td>

            <td>${vencimentoFormatado}</td>

            <td>
                <span class="status ${classeStatus}"></span>
            </td>

            <td>
                <button
                    class="btn-editar"
                    onclick="editarLote(${lote.id})"
                >
                    Editar
                </button>
            </td>

            <td>
                <button
                    class="btn-excluir"
                    onclick="excluirLote(${lote.id})"
                >
                    X
                </button>
            </td>
        `;

        listaLotes.appendChild(linha);
    });
}


/* Editar */

function editarLote(id) {

    window.location.href = `form.html?id=${id}`;

}


/* Excluir */

function excluirLote(id) {

    const confirmar =
        confirm("Deseja realmente excluir este lote?");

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


/* Pesquisa */

campoPesquisa.addEventListener("input", function () {

    const textoPesquisa =
        campoPesquisa.value.toLowerCase();

    const lotesFiltrados =
        lotesCarregados.filter(lote => {

            const produto = produtosCarregados.find(
                item => item.id == lote.produtoId
            );

            const nomeProduto =
                produto ? produto.nome.toLowerCase() : "";

            const codigoLote =
                lote.numeroLote.toLowerCase();

            return (
                nomeProduto.includes(textoPesquisa) ||
                codigoLote.includes(textoPesquisa)
            );
        });

    mostrarLotes(lotesFiltrados);
});


/* Atualizar */

btnAtualizar.addEventListener(
    "click",
    carregarLotes
);


/* Cadastrar */

btnCadastrar.addEventListener("click", function () {

    window.location.href = "form.html";

});


/* Carrega quando entrar na página */

carregarLotes();