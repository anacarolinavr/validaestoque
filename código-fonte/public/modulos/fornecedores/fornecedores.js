
const API_URL = "http://localhost:3000";

const listaFornecedores = document.getElementById("listaFornecedores");
const mensagem = document.getElementById("mensagem");
const campoPesquisa = document.getElementById("campoPesquisa");
const btnAtualizar = document.getElementById("btnAtualizar");
const btnCadastrar = document.getElementById("btnCadastrar");
const btnCancelar = document.getElementById("btnCancelar");
const formFornecedor = document.getElementById("formFornecedor");

let fornecedoresCarregados = [];
let categoriasCarregadas = [];
let fornecedorEditandoId = null;



async function carregarFornecedores() {
    try {
        const respostas = await Promise.all([
            fetch(`${API_URL}/fornecedores`),
            fetch(`${API_URL}/categorias`)
        ]);

        for (const resposta of respostas) {
            if (!resposta.ok) {
                throw new Error("Erro ao carregar dados.");
            }
        }

        fornecedoresCarregados = await respostas[0].json();
        categoriasCarregadas = await respostas[1].json();

        preencherCategorias();
        pesquisarFornecedores();

    } catch (erro) {
        console.error("Erro ao carregar:", erro);
        mensagem.textContent = "Erro ao carregar fornecedores.";
        mensagem.hidden = false;
    }
}



function preencherCategorias() {
    const select = document.getElementById("categoria");

    select.innerHTML =
        '<option value="">Selecione uma categoria</option>';

    categoriasCarregadas.forEach(categoria => {
        const opcao = document.createElement("option");

        opcao.value = categoria.id;
        opcao.textContent = categoria.nome;

        select.appendChild(opcao);
    });
}


function mostrarFornecedores(fornecedores) {
    listaFornecedores.innerHTML = "";

    if (fornecedores.length === 0) {
        mensagem.textContent = "Nenhum fornecedor encontrado";
        mensagem.hidden = false;
        return;
    }

    mensagem.hidden = true;

    fornecedores.forEach(fornecedor => {
        const ids = fornecedor.categoriasFornecidas || [];

        const nomesCategorias = ids.map(id => {
            const categoria = categoriasCarregadas.find(
                item => String(item.id) === String(id)
            );

            return categoria ? categoria.nome : "-";
        }).join(", ");

        const linha = document.createElement("tr");

        const valores = [
            fornecedor.razaoSocial,
            fornecedor.cnpj,
            fornecedor.telefone,
            fornecedor.email,
            nomesCategorias || "-"
        ];

        valores.forEach(valor => {
            const coluna = document.createElement("td");
            coluna.textContent = valor || "-";
            linha.appendChild(coluna);
        });

        const colunaAcoes = document.createElement("td");

        const editar = document.createElement("button");
        editar.textContent = "Editar";
        editar.className = "btn-editar";
        editar.addEventListener("click", () => {
            editarFornecedor(fornecedor.id);
        });

        const excluir = document.createElement("button");
        excluir.textContent = "X";
        excluir.className = "btn-excluir";
        excluir.addEventListener("click", () => {
            excluirFornecedor(fornecedor.id);
        });

        colunaAcoes.appendChild(editar);
        colunaAcoes.appendChild(excluir);
        linha.appendChild(colunaAcoes);

        listaFornecedores.appendChild(linha);
    });
}



function novoFornecedor() {
    fornecedorEditandoId = null;
    formFornecedor.reset();
    formFornecedor.hidden = false;
    document.getElementById("btnSalvar").textContent = "Salvar";
}



function editarFornecedor(id) {
    const fornecedor = fornecedoresCarregados.find(
        item => String(item.id) === String(id)
    );

    if (!fornecedor) return;

    fornecedorEditandoId = fornecedor.id;

    document.getElementById("razaoSocial").value =
        fornecedor.razaoSocial || "";

    document.getElementById("cnpj").value =
        fornecedor.cnpj || "";

    document.getElementById("telefone").value =
        fornecedor.telefone || "";

    document.getElementById("email").value =
        fornecedor.email || "";

    document.getElementById("categoria").value =
        fornecedor.categoriasFornecidas?.[0] || "";

    document.getElementById("btnSalvar").textContent = "Atualizar";

    formFornecedor.hidden = false;
}


async function salvarFornecedor(evento) {
    evento.preventDefault();

    const razaoSocial = document.getElementById("razaoSocial").value.trim();
    const cnpj = document.getElementById("cnpj").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const email = document.getElementById("email").value.trim();
    const categoriaId = document.getElementById("categoria").value;

    if (!razaoSocial || !cnpj || !telefone || !email || !categoriaId) {
        alert("Preencha todos os campos.");
        return;
    }

    const fornecedor = {
        razaoSocial: razaoSocial,
        cnpj: cnpj,
        telefone: telefone,
        email: email,
        categoriasFornecidas: [categoriaId]
    };

    const editando = fornecedorEditandoId !== null;

    const url = editando
        ? `${API_URL}/fornecedores/${fornecedorEditandoId}`
        : `${API_URL}/fornecedores`;

    const metodo = editando ? "PUT" : "POST";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(fornecedor)
        });

        if (!resposta.ok) {
            throw new Error("Erro ao salvar fornecedor.");
        }

        alert(editando
            ? "Fornecedor atualizado com sucesso!"
            : "Fornecedor cadastrado com sucesso!"
        );

        cancelarFormulario();
        await carregarFornecedores();

    } catch (erro) {
        console.error("Erro ao salvar:", erro);
        alert("Não foi possível salvar o fornecedor.");
    }
}



async function excluirFornecedor(id) {
    const confirmar = confirm(
        "Deseja realmente excluir este fornecedor?"
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(
            `${API_URL}/fornecedores/${id}`,
            { method: "DELETE" }
        );

        if (!resposta.ok) {
            throw new Error("Erro ao excluir fornecedor.");
        }

        alert("Fornecedor excluído com sucesso!");

        cancelarFormulario();
        await carregarFornecedores();

    } catch (erro) {
        console.error("Erro ao excluir:", erro);
        alert("Não foi possível excluir o fornecedor.");
    }
}



function pesquisarFornecedores() {
    const texto = campoPesquisa.value.toLowerCase().trim();

    const filtrados = fornecedoresCarregados.filter(fornecedor => {
        const razao = (fornecedor.razaoSocial || "").toLowerCase();
        const cnpj = (fornecedor.cnpj || "").toLowerCase();

        return razao.includes(texto) || cnpj.includes(texto);
    });

    mostrarFornecedores(filtrados);
}



function cancelarFormulario() {
    formFornecedor.reset();
    formFornecedor.hidden = true;
    fornecedorEditandoId = null;
}



btnAtualizar.addEventListener("click", carregarFornecedores);
btnCadastrar.addEventListener("click", novoFornecedor);
btnCancelar.addEventListener("click", cancelarFormulario);

campoPesquisa.addEventListener("input", pesquisarFornecedores);
formFornecedor.addEventListener("submit", salvarFornecedor);



carregarFornecedores();
