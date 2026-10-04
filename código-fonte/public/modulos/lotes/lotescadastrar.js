const API_URL = "http://localhost:3000";
const URL_LISTAGEM = "index.html";

const $ = id => document.getElementById(id);

let produtosCarregados = [];
let fornecedoresCarregados = [];
let lotesCarregados = [];

// PEGAR ID DO LOTE PARA EDIÇÃO
const urlParams = new URLSearchParams(window.location.search);
const loteId = urlParams.get("id");

// CARREGAR PRODUTOS, FORNECEDORES E LOTES
async function carregarAuxiliares() {
    try {
        const [resProdutos, resFornecedores, resLotes] = await Promise.all([
            fetch(`${API_URL}/produtos`),
            fetch(`${API_URL}/fornecedores`),
            fetch(`${API_URL}/lotes`)
        ]);

        if (!resProdutos.ok) {
            throw new Error("Erro ao carregar produtos.");
        }

        if (!resFornecedores.ok) {
            throw new Error("Erro ao carregar fornecedores.");
        }

        if (!resLotes.ok) {
            throw new Error("Erro ao carregar lotes.");
        }

        produtosCarregados = await resProdutos.json();
        fornecedoresCarregados = await resFornecedores.json();
        lotesCarregados = await resLotes.json();

        preencherProdutos();
        preencherFornecedores();
        mostrarLotes();

    } catch (erro) {
        console.error("Erro ao carregar produtos, fornecedores e lotes:", erro);

        alert(
            "Não foi possível carregar produtos, fornecedores e lotes. " +
            "Verifique se o JSON Server está funcionando em http://localhost:3000."
        );
    }
}

// PREENCHER SELECT DE PRODUTOS
function preencherProdutos() {
    const selectProduto = $("produto");

    if (!selectProduto) return;

    selectProduto.innerHTML = `
        <option value="">Selecione um produto</option>
    `;

    produtosCarregados.forEach(produto => {
        const option = document.createElement("option");

        option.value = produto.id;
        option.textContent = produto.nome;

        selectProduto.appendChild(option);
    });
}

// PREENCHER SELECT DE FORNECEDORES
function preencherFornecedores() {
    const selectFornecedor = $("fornecedor");

    if (!selectFornecedor) return;

    selectFornecedor.innerHTML = `
        <option value="">Selecione um fornecedor</option>
    `;

    fornecedoresCarregados.forEach(fornecedor => {
        const option = document.createElement("option");

        option.value = fornecedor.id;

        option.textContent =
            fornecedor.razaoSocial ||
            fornecedor.nome ||
            fornecedor.id;

        selectFornecedor.appendChild(option);
    });
}

// FORMATAR DATA PARA DD/MM/AAAA
function formatarData(data) {
    if (!data) return "-";

    const partes = data.split("-");

    if (partes.length !== 3) {
        return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// MOSTRAR LOTES NA TABELA
function mostrarLotes() {
    const lista = $("lista");

    if (!lista) return;

    lista.innerHTML = "";

    lotesCarregados.forEach(lote => {

        // LOCALIZAR O PRODUTO DO LOTE
        const produto = produtosCarregados.find(
            item => item.id == lote.produtoId
        );

        // LOCALIZAR O FORNECEDOR DO LOTE
        const fornecedor = fornecedoresCarregados.find(
            item => item.id == lote.fornecedorId
        );

        // CRIAR LINHA DA TABELA
        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${produto ? produto.nome : "-"}</td>

            <td>${lote.id}</td>

            <td>${lote.quantidade}</td>

            <td>${formatarData(lote.dataValidade)}</td>

            <td>${lote.numeroLote || "-"}</td>

            <td>
                ${
                    fornecedor
                        ? (fornecedor.razaoSocial ||
                           fornecedor.nome ||
                           fornecedor.id)
                        : "-"
                }
            </td>
        `;

        lista.appendChild(linha);
    });
}

// OBTER DATA ATUAL
function obterDataAtual() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

// SALVAR OU ATUALIZAR LOTE
async function salvarLote(evento) {
    evento.preventDefault();

    const produtoId = $("produto").value;
    const fornecedorId = $("fornecedor").value;
    const numeroLote = $("numeroLote").value.trim();
    const quantidade = Number($("quantidade").value);
    const dataValidade = $("dataValidade").value;

    // VALIDAÇÕES
    if (!produtoId) {
        alert("Selecione um produto.");
        return;
    }

    if (!fornecedorId) {
        alert("Selecione um fornecedor.");
        return;
    }

    if (!numeroLote) {
        alert("Informe o número do lote.");
        return;
    }

    if (!quantidade || quantidade <= 0) {
        alert("Informe uma quantidade válida.");
        return;
    }

    if (!dataValidade) {
        alert("Informe a data de vencimento.");
        return;
    }

    // OBJETO DO LOTE
    const lote = {
        produtoId: produtoId,
        fornecedorId: fornecedorId,
        numeroLote: numeroLote,
        quantidade: quantidade,
        dataEntrada: obterDataAtual(),
        dataValidade: dataValidade
    };

    try {
        let resposta;

        // SE EXISTE ID, ATUALIZA
        if (loteId) {

            resposta = await fetch(`${API_URL}/lotes/${loteId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(lote)
            });

        // SE NÃO EXISTE ID, CADASTRA
        } else {

            resposta = await fetch(`${API_URL}/lotes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(lote)
            });
        }

        if (!resposta.ok) {
            throw new Error("Erro ao salvar lote.");
        }

        alert(
            loteId
                ? "Lote atualizado com sucesso!"
                : "Lote cadastrado com sucesso!"
        );

        window.location.href = URL_LISTAGEM;

    } catch (erro) {
        console.error("Erro ao salvar lote:", erro);

        alert("Não foi possível salvar o lote.");
    }
}

// CARREGAR LOTE PARA EDIÇÃO
async function carregarLoteParaEdicao() {
    if (!loteId) return;

    try {
        const resposta = await fetch(`${API_URL}/lotes/${loteId}`);

        if (!resposta.ok) {
            throw new Error("Lote não encontrado.");
        }

        const lote = await resposta.json();

        $("produto").value = String(lote.produtoId);
        $("fornecedor").value = String(lote.fornecedorId);
        $("numeroLote").value = lote.numeroLote || "";
        $("quantidade").value = lote.quantidade || "";
        $("dataValidade").value = lote.dataValidade || "";

        const titulo = document.querySelector("h1");

        if (titulo) {
            titulo.textContent = "Editar Lote";
        }

    } catch (erro) {
        console.error("Erro ao carregar lote:", erro);

        alert("Não foi possível carregar o lote.");
    }
}

// CANCELAR
function cancelar() {
    window.location.href = URL_LISTAGEM;
}

// NOVO CADASTRO
function novoCadastro() {
    window.location.href = "lotescadastrar.html";
}

// INICIALIZAÇÃO DA PÁGINA
document.addEventListener("DOMContentLoaded", async () => {

    // Carrega produtos, fornecedores e lotes
    await carregarAuxiliares();

    // Se estiver editando, carrega os dados do lote
    await carregarLoteParaEdicao();

    // FORMULÁRIO
    const formulario = $("f");

    if (formulario) {
        formulario.addEventListener("submit", salvarLote);
    }

    // BOTÃO CANCELAR
    const btnCancelar = $("cancelar");

    if (btnCancelar) {
        btnCancelar.addEventListener("click", cancelar);
    }

    // BOTÃO NOVO
    const btnNovo = $("novo");

    if (btnNovo) {
        btnNovo.addEventListener("click", novoCadastro);
    }
});