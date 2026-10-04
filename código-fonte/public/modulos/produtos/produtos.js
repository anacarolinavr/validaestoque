const listaProdutos = document.getElementById("listaProdutos");
const mensagem = document.getElementById("mensagem");
const btnAtualizar = document.getElementById("btnAtualizar");
const campoPesquisa = document.getElementById("campoPesquisa");
const btnCadastrar = document.getElementById("btnCadastrar");

// URL base para o JSON Server
const API_URL = "http://localhost:3000";

let produtosCarregados = [];
let categoriasCarregadas = [];
let fornecedoresCarregados = [];
let lotesCarregados = [];
let movimentacoesCarregadas = [];

function carregarProdutos() {

    Promise.all([
        fetch(`${API_URL}/produtos`).then(resposta => resposta.json()),
        fetch(`${API_URL}/categorias`).then(resposta => resposta.json()).catch(() => []),
        fetch(`${API_URL}/fornecedores`).then(resposta => resposta.json()).catch(() => []),
        fetch(`${API_URL}/lotes`).then(resposta => resposta.json()).catch(() => []),
        fetch(`${API_URL}/movimentacoes`).then(resposta => resposta.json()).catch(() => [])
    ])
    .then(dados => {

        produtosCarregados = dados[0] || [];
        categoriasCarregadas = dados[1] || [];
        fornecedoresCarregados = dados[2] || [];
        lotesCarregados = dados[3] || [];
        movimentacoesCarregadas = dados[4] || [];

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

    if (!produtos || produtos.length === 0) {
        mensagem.innerHTML = "Nenhum produto encontrado";
        mensagem.style.display = "block";
        return;
    }

    mensagem.style.display = "none";

    produtos.forEach(produto => {

        // Busca por relacionamento de ID
        const categoria = categoriasCarregadas.find(
            item => item.id == produto.categoriaId
        );

        const fornecedor = fornecedoresCarregados.find(
            item => item.id == produto.fornecedorId
        );

        // Fallback: Exibe a busca por ID ou o texto salvo diretamente no produto
        const nomeCategoria = categoria 
            ? (categoria.nome || categoria.descricao) 
            : (produto.categoria || "-");

        const nomeFornecedor = fornecedor 
            ? (fornecedor.razaoSocial || fornecedor.nome) 
            : (produto.fornecedor || "-");

        // Cálculo do Estoque
        const lotesProduto = lotesCarregados.filter(
            lote => lote.produtoId == produto.id
        );

        let estoqueAtual = 0;

        if (lotesProduto.length > 0) {
            lotesProduto.forEach(lote => {
                estoqueAtual += Number(lote.quantidade || 0);
            });

            const saidasProduto = movimentacoesCarregadas.filter(
                movimentacao =>
                    movimentacao.produtoId == produto.id &&
                    movimentacao.tipo == "saida"
            );

            saidasProduto.forEach(movimentacao => {
                estoqueAtual -= Number(movimentacao.quantidade || 0);
            });
        } else {
            // Se não houver lote cadastrado, utiliza o estoque informado no formulário
            estoqueAtual = Number(produto.estoqueAtual ?? produto.atual ?? 0);
        }

        const preco = Number(produto.precoVenda ?? produto.preco ?? 0);
        const codigoExibicao = produto.codigoBarras || produto.codigo || produto.cod || "-";

        const linha = document.createElement("tr");

        // Aspas adicionadas em '${produto.id}' para garantir o funcionamento do botão Editar/Excluir com IDs do tipo string/number
        linha.innerHTML = `
            <td>${produto.nome || "-"}</td>
            <td>${codigoExibicao}</td>
            <td>${nomeCategoria}</td>
            <td>${estoqueAtual}</td>
            <td>R$ ${preco.toFixed(2)}</td>
            <td>${nomeFornecedor}</td>

            <td>
                <button class="btn-editar" onclick="editarProduto('${produto.id}')">
                    Editar
                </button>
            </td>

            <td>
                <button class="btn-excluir" onclick="excluirProduto('${produto.id}')">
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

    fetch(`${API_URL}/produtos/${id}`, {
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
        const nome = (produto.nome || "").toLowerCase();
        const codBarras = (produto.codigoBarras || produto.codigo || produto.cod || "").toLowerCase();

        return nome.includes(textoPesquisa) || codBarras.includes(textoPesquisa);
    });

    mostrarProdutos(produtosFiltrados);
});

btnAtualizar.addEventListener("click", carregarProdutos);

btnCadastrar.addEventListener("click", function () {
    window.location.href = "form.html";
});

carregarProdutos();