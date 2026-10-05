document.addEventListener("DOMContentLoaded", function () {
    const listaCategorias = document.getElementById("listaCategorias");
    const mensagem = document.getElementById("mensagem");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const btnCadastrar = document.getElementById("btnCadastrar");

    const API_URL = "http://localhost:3000";
    let categoriasCarregadas = [];

    // Redireciona para a tela de formulário no modo "Criar"
    btnCadastrar.addEventListener("click", function () {
        window.location.href = "form.html";
    });

    // Atualiza a listagem manualmente
    btnAtualizar.addEventListener("click", carregarCategorias);

    // Função principal de busca na API
    function carregarCategorias() {
        fetch(`${API_URL}/categorias`)
            .then(resposta => {
                if (!resposta.ok) throw new Error("Erro de comunicação com a API");
                return resposta.json();
            })
            .then(dados => {
                categoriasCarregadas = dados || [];
                mostrarCategorias(categoriasCarregadas);
            })
            .catch(erro => {
                console.warn("API offline. Fallback visual ativado.");
                // Fallback para não quebrar a tela de listagem caso a API esteja desligada
                categoriasCarregadas = [
                    { id: 1, nome: "Laticínios", descricao: "Derivados do leite", cor: "#006400" },
                    { id: 2, nome: "Bebidas", descricao: "Sucos e refrigerantes", cor: "#0000FF" }
                ];
                mostrarCategorias(categoriasCarregadas);
            });
    }

    // Renderiza o HTML da tabela
    function mostrarCategorias(categorias) {
        listaCategorias.innerHTML = "";

        if (!categorias || categorias.length === 0) {
            mensagem.style.display = "block";
            return;
        }

        mensagem.style.display = "none";

        categorias.forEach(categoria => {
            const linha = document.createElement("tr");

            // A mágica da cor: criamos uma div redonda pintada com a cor vinda do banco
            const corHtml = categoria.cor 
                ? `<div class="circulo-cor" style="background-color: ${categoria.cor};"></div>` 
                : "-";

            linha.innerHTML = `
                <td>${categoria.nome || "-"}</td>
                <td>${categoria.descricao || "-"}</td>
                <td>${corHtml}</td>
                <td>
                    <button class="btn-editar" data-id="${categoria.id}">Editar</button>
                </td>
                <td>
                    <button class="btn-excluir" data-id="${categoria.id}">X</button>
                </td>
            `;

            listaCategorias.appendChild(linha);
        });

        // Adiciona os eventos de clique nos botões recém-criados
        document.querySelectorAll(".btn-editar").forEach(btn => {
            btn.addEventListener("click", function () {
                const id = this.getAttribute("data-id");
                window.location.href = `form.html?id=${id}`;
            });
        });

        document.querySelectorAll(".btn-excluir").forEach(btn => {
            btn.addEventListener("click", function () {
                const id = this.getAttribute("data-id");
                excluirCategoria(id);
            });
        });
    }

    // Função de exclusão com confirmação
    function excluirCategoria(id) {
        const confirmar = confirm("Deseja realmente excluir esta categoria?");

        if (!confirmar) return;

        fetch(`${API_URL}/categorias/${id}`, {
            method: "DELETE"
        })
        .then(resposta => {
            if (!resposta.ok) throw new Error("Erro ao excluir");
            alert("Categoria excluída com sucesso!");
            carregarCategorias(); // Recarrega a tabela
        })
        .catch(erro => {
            alert("Não foi possível excluir a categoria. Verifique o servidor.");
        });
    }

    // Lógica da barra de pesquisa em tempo real
    campoPesquisa.addEventListener("input", function () {
        const textoPesquisa = campoPesquisa.value.toLowerCase();

        const categoriasFiltradas = categoriasCarregadas.filter(categoria => {
            const nome = (categoria.nome || "").toLowerCase();
            const descricao = (categoria.descricao || "").toLowerCase();
            return nome.includes(textoPesquisa) || descricao.includes(textoPesquisa);
        });

        mostrarCategorias(categoriasFiltradas);
    });

    // Inicializa a tela buscando os dados
    carregarCategorias();
});