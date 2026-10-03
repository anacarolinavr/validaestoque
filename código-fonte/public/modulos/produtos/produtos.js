const listaProdutos = document.getElementById("listaProdutos");
const mensagem = document.getElementById("mensagem");
const btnAtualizar = document.getElementById("btnAtualizar");
const campoPesquisa = document.getElementById("campoPesquisa");
const btnCadastrar = document.getElementById("btnCadastrar");

let produtosCarregados = [];
let categoriasCarregadas = [];
let fornecedoresCarregados = [];
let lotesCarregados = [];
let movimentacoesCarregadas = [];

function carregarProdutos() {

    Promise.all([
        fetch("/produtos").then(resposta => resposta.json()),
        fetch("/categorias").then(resposta => resposta.json()),
        fetch("/fornecedores").then(resposta => resposta.json()),
        fetch("/lotes").then(resposta => resposta.json()),
        fetch("/movimentacoes").then(resposta => resposta.json())
    ])
    .then(dados => {

        produtosCarregados = dados[0];
        categoriasCarregadas = dados[1];
        fornecedoresCarregados = dados[2];
        lotesCarregados = dados[3];
        movimentacoesCarregadas = dados[4];

        mostrarProdutos(produtosCarregados);
    })
    .catch(erro => {

        console.log("Erro ao carregar produtos:", erro);

        mensagem.innerHTML = "Erro ao carregar os produtos.";
        mensagem.style.display = "block";
    });
}

function mostrarProdutos(produtos) {

    listaProdutos.innerHTML = "";

    if (produtos.length === 0) {
        mensagem.innerHTML = "Nenhum produto encontrado";
        mensagem.style.display = "block";
        return;
    }

    mensagem.style.display = "none";

    produtos.forEach(produto => {

        const categoria = categoriasCarregadas.find(
            item => item.id == produto.categoriaId
        );

        const fornecedor = fornecedoresCarregados.find(
            item => item.id == produto.fornecedorId
        );

        const lotesProduto = lotesCarregados.filter(
            lote => lote.produtoId == produto.id
        );

        let estoqueAtual = 0;

        lotesProduto.forEach(lote => {
            estoqueAtual = estoqueAtual + lote.quantidade;
        });

        const saidasProduto = movimentacoesCarregadas.filter(
            movimentacao =>
                movimentacao.produtoId == produto.id &&
                movimentacao.tipo == "saida"
        );

        saidasProduto.forEach(movimentacao => {
            estoqueAtual = estoqueAtual - movimentacao.quantidade;
        });

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${produto.nome}</td>
            <td>${produto.codigoBarras}</td>
            <td>${categoria ? categoria.nome : "-"}</td>
            <td>${estoqueAtual}</td>
            <td>R$ ${produto.precoVenda.toFixed(2)}</td>
            <td>${fornecedor ? fornecedor.razaoSocial : "-"}</td>

            <td>
                <button class="btn-editar" onclick="editarProduto(${produto.id})">
                    Editar
                </button>
            </td>

            <td>
                <button class="btn-excluir" onclick="excluirProduto(${produto.id})">
                    X
                </button>
            </td>
        `;

        listaProdutos.appendChild(linha);
    });
}

function editarProduto(id) {
    window.location.href = `form.html?id=${id}`;
}

function excluirProduto(id) {

    const confirmar = confirm("Deseja realmente excluir este produto?");

    if (!confirmar) {
        return;
    }

    fetch(`/produtos/${id}`, {
        method: "DELETE"
    })
    .then(resposta => {

        if (!resposta.ok) {
            throw new Error("Erro ao excluir produto");
        }

        alert("Produto excluído com sucesso!");

        carregarProdutos();
    })
    .catch(erro => {
        console.log("Erro ao excluir produto:", erro);
        alert("Não foi possível excluir o produto.");
    });
}

campoPesquisa.addEventListener("input", function () {

    const textoPesquisa = campoPesquisa.value.toLowerCase();

    const produtosFiltrados = produtosCarregados.filter(produto => {

        return produto.nome.toLowerCase().includes(textoPesquisa) ||
               produto.codigoBarras.includes(textoPesquisa);
    });

    mostrarProdutos(produtosFiltrados);
});

btnAtualizar.addEventListener("click", carregarProdutos);

btnCadastrar.addEventListener("click", function () {
    window.location.href = "form.html";
});

carregarProdutos();