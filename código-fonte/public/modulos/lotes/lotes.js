const listaLotes = document.getElementById("listaLotes");
const mensagem = document.getElementById("mensagem");
const btnAtualizar = document.getElementById("btnAtualizar");
const campoPesquisa = document.getElementById("campoPesquisa");
const btnCadastrar = document.getElementById("btnCadastrar");

let lotesCarregados = [];
let produtosCarregados = [];


/* =========================
   CARREGAR LOTES
========================= */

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


/* =========================
   MOSTRAR LOTES NA TABELA
========================= */

function mostrarLotes(lotes) {

    listaLotes.innerHTML = "";

    if (lotes.length === 0) {

        mensagem.innerHTML = "Nenhum lote encontrado";
        mensagem.style.display = "block";

        return;
    }

    mensagem.style.display = "none";


    lotes.forEach(lote => {

        // Procura o produto relacionado ao lote
        const produto = produtosCarregados.find(
            item => item.id == lote.produtoId
        );


        // Cria uma nova linha na tabela
        const linha = document.createElement("tr");


        linha.innerHTML = `
            <td>${produto ? produto.nome : "-"}</td>

            <td>${lote.numeroLote}</td>

            <td>${lote.quantidade}</td>

            <td>${formatarData(lote.dataValidade)}</td>

            <td>${verificarStatus(lote.dataValidade)}</td>

            <td>
                <button class="btn-editar" onclick="editarLote(${lote.id})">
                    Editar
                </button>
            </td>

            <td>
                <button class="btn-excluir" onclick="excluirLote(${lote.id})">
                    X
                </button>
            </td>
        `;


        listaLotes.appendChild(linha);
    });
}


/* =========================
   FORMATAR DATA
========================= */

function formatarData(data) {

    if (!data) {
        return "-";
    }

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


/* =========================
   VERIFICAR STATUS DO LOTE
========================= */

function verificarStatus(dataValidade) {

    if (!dataValidade) {
        return "-";
    }

    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);

    const partes = dataValidade.split("-");

    const vencimento = new Date(
        partes[0],
        partes[1] - 1,
        partes[2]
    );


    if (vencimento < hoje) {
        return "Vencido";
    }

    return "Válido";
}


/* =========================
   EDITAR LOTE
========================= */

function editarLote(id) {

    window.location.href = `form.html?id=${id}`;
}


/* =========================
   EXCLUIR LOTE
========================= */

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

        console.log(
            "Erro ao excluir lote:",
            erro
        );


        alert(
            "Não foi possível excluir o lote."
        );
    });
}


/* =========================
   PESQUISAR LOTES
========================= */

campoPesquisa.addEventListener("input", function () {

    const textoPesquisa =
        campoPesquisa.value.toLowerCase();


    const lotesFiltrados = lotesCarregados.filter(lote => {

        // Procura o produto relacionado ao lote
        const produto = produtosCarregados.find(
            item => item.id == lote.produtoId
        );


        const nomeProduto = produto
            ? produto.nome.toLowerCase()
            : "";


        const numeroLote = lote.numeroLote
            ? lote.numeroLote.toLowerCase()
            : "";


        return (
            nomeProduto.includes(textoPesquisa) ||
            numeroLote.includes(textoPesquisa)
        );
    });


    mostrarLotes(lotesFiltrados);
});


/* =========================
   BOTÃO ATUALIZAR
========================= */

btnAtualizar.addEventListener("click", carregarLotes);


/* =========================
   BOTÃO CADASTRAR
========================= */

btnCadastrar.addEventListener("click", function () {

    window.location.href = "form.html";
});


/* =========================
   CARREGAR AO ABRIR A PÁGINA
========================= */

carregarLotes();