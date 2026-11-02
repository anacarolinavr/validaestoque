const API_FORNECEDOR_URL = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", function () {
    const listaFornecedores = document.getElementById("listaFornecedores");
    const mensagem = document.getElementById("mensagem");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const btnCadastrar = document.getElementById("btnCadastrar");

let fornecedoresCarregados = [];
let categoriasCarregadas = [];

async function carregarFornecedores() {
    try {
        const [respostaFornecedores, respostaCategorias] =
            await Promise.all([
                fetch(`${API_FORNECEDOR_URL}/fornecedores`),
                fetch(`${API_FORNECEDOR_URL}/categorias`)
    ]);

        if (!respostaFornecedores.ok || !respostaCategorias.ok) {
            throw new Error("Erro de comunicação com a API.");
        }

        fornecedoresCarregados =
            await respostaFornecedores.json();

        categoriasCarregadas =
            await respostaCategorias.json();

        mostrarFornecedores(fornecedoresCarregados);

    } catch (erro) {
        console.error("Erro ao carregar fornecedores:", erro);

        listaFornecedores.innerHTML = "";

        mensagem.textContent =
            "Não foi possível carregar os fornecedores. Verifique o JSON Server.";

        mensagem.style.display = "block";
    }
}

    // Converte os IDs das categorias em nomes.
    function obterCategorias(fornecedor) {
        const ids = fornecedor.categoriasFornecidas || [];

        const nomes = ids.map(function (idCategoria) {
            const categoria = categoriasCarregadas.find(function (item) {
                return String(item.id) === String(idCategoria);
            });

            return categoria ? categoria.nome : null;
        })
        .filter(Boolean);

        return nomes.length ? nomes.join(", ") : "-";
    }

    // Monta as linhas da tabela.
    function mostrarFornecedores(fornecedores) {
        listaFornecedores.innerHTML = "";

        if (!fornecedores || fornecedores.length === 0) {
            mensagem.textContent = "Nenhum fornecedor encontrado.";
            mensagem.style.display = "block";
            return;
        }

        mensagem.style.display = "none";

        fornecedores.forEach(function (fornecedor) {
            const linha = document.createElement("tr");

            const valores = [
                fornecedor.razaoSocial,
                fornecedor.cnpj,
                fornecedor.telefone,
                fornecedor.email,
                obterCategorias(fornecedor)
            ];

            valores.forEach(function (valor) {
                const celula = document.createElement("td");
                celula.textContent = valor || "-";
                linha.appendChild(celula);
            });


            // Coluna do botão Editar.
            const celulaEditar = document.createElement("td");
            const btnEditar = document.createElement("button");

            btnEditar.type = "button";
            btnEditar.className = "btn-editar";
            btnEditar.textContent = "Editar";

            btnEditar.addEventListener("click", function () {
                window.location.href =
                    `form.html?id=${encodeURIComponent(fornecedor.id)}`;
            });

            celulaEditar.appendChild(btnEditar);
            linha.appendChild(celulaEditar);

            // Coluna do botão Excluir.
            const celulaExcluir = document.createElement("td");
            const btnExcluir = document.createElement("button");

            btnExcluir.type = "button";
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "X";
            btnExcluir.setAttribute("aria-label", "Excluir fornecedor");

            btnExcluir.addEventListener("click", function () {
                excluirFornecedor(fornecedor.id);
            });

            celulaExcluir.appendChild(btnExcluir);
            linha.appendChild(celulaExcluir);


            listaFornecedores.appendChild(linha);
        });
    }

    // Pesquisa por razão social, CNPJ, telefone, e-mail ou categoria.
    campoPesquisa.addEventListener("input", function () {
        const termo = campoPesquisa.value.trim().toLowerCase();

        const filtrados = fornecedoresCarregados.filter(function (fornecedor) {
            const dados = [
                fornecedor.razaoSocial,
                fornecedor.cnpj,
                fornecedor.telefone,
                fornecedor.email,
                obterCategorias(fornecedor)
            ];

            return dados.some(function (valor) {
                return String(valor || "").toLowerCase().includes(termo);
            });
        });

        mostrarFornecedores(filtrados);
    });

    // Exclui um fornecedor após confirmação.
        async function excluirFornecedor(id) {
            const confirmar = window.confirm(
                "Deseja realmente excluir este fornecedor?"
        );

        if (!confirmar) {
            return;
        }

        try {
            const resposta = await fetch(
                `${API_FORNECEDOR_URL}/fornecedores/${encodeURIComponent(id)}`,
                    { method: "DELETE" }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível excluir o fornecedor.");
            }

            await carregarFornecedores();
            window.alert("Fornecedor excluído com sucesso!");
        } catch (erro) {
            console.error("Erro ao excluir fornecedor:", erro);
                window.alert(
                    "Não foi possível excluir o fornecedor. Verifique o servidor."
            );
        }
    }

btnAtualizar.addEventListener("click", carregarFornecedores);

btnCadastrar.addEventListener("click", function () {
    window.location.href = "form.html";
});

    // Inicializa a tela.
        carregarFornecedores();
});
