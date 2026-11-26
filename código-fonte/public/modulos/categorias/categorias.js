document.addEventListener("DOMContentLoaded", function () {
    const listaCategorias = document.getElementById("listaCategorias");
    const mensagem = document.getElementById("mensagem");
    const mensagemErro = document.getElementById("mensagem-erro");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const btnCadastrar = document.getElementById("btnCadastrar");

    const REGEX_COR = /^#[0-9a-fA-F]{6}$/;
    let categoriasCarregadas = [];

    // Redireciona para a tela de formulário no modo "Criar"
    btnCadastrar.addEventListener("click", function () {
        window.location.href = "form.html";
    });

    // Atualiza a listagem manualmente
    btnAtualizar.addEventListener("click", carregarCategorias);

    function mostrarErro(texto) {
        mensagemErro.textContent = texto;
        mensagemErro.style.display = "block";
    }

    function esconderErro() {
        mensagemErro.textContent = "";
        mensagemErro.style.display = "none";
    }

    function carregarCategorias() {
        esconderErro();
        fetch(`${API_BASE}/categorias`)
            .then(resposta => {
                if (!resposta.ok) throw new Error("Erro de comunicação com a API: " + resposta.status);
                return resposta.json();
            })
            .then(dados => {
                categoriasCarregadas = dados || [];
                aplicarFiltro();
            })
            .catch(erro => {
                console.error("Erro ao carregar categorias:", erro);
                categoriasCarregadas = [];
                listaCategorias.innerHTML = "";
                mensagem.style.display = "none";
                mostrarErro("Não foi possível carregar as categorias. Verifique se o JSON Server está rodando e clique em Atualizar.");
            });
    }

    function criarCelula(texto) {
        const celula = document.createElement("td");
        celula.textContent = texto || "-";
        return celula;
    }

    // Renderiza as linhas da tabela
    function mostrarCategorias(categorias) {
        listaCategorias.innerHTML = "";

        if (!categorias || categorias.length === 0) {
            mensagem.style.display = "block";
            return;
        }

        mensagem.style.display = "none";

        categorias.forEach(categoria => {
            const linha = document.createElement("tr");

            linha.appendChild(criarCelula(categoria.nome));
            linha.appendChild(criarCelula(categoria.descricao));

            const celulaCor = document.createElement("td");
            if (REGEX_COR.test(categoria.cor || "")) {
                const circulo = document.createElement("div");
                circulo.className = "circulo-cor";
                circulo.style.backgroundColor = categoria.cor;
                circulo.title = categoria.cor;
                celulaCor.appendChild(circulo);
            } else {
                celulaCor.textContent = "-";
            }
            linha.appendChild(celulaCor);

            const celulaEditar = document.createElement("td");
            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "btn-editar";
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", function () {
                window.location.href = "form.html?id=" + encodeURIComponent(categoria.id);
            });
            celulaEditar.appendChild(btnEditar);
            linha.appendChild(celulaEditar);

            const celulaExcluir = document.createElement("td");
            const btnExcluir = document.createElement("button");
            btnExcluir.type = "button";
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "Excluir";
            btnExcluir.addEventListener("click", function () {
                excluirCategoria(categoria);
            });
            celulaExcluir.appendChild(btnExcluir);
            linha.appendChild(celulaExcluir);

            listaCategorias.appendChild(linha);
        });
    }

    // Conta pelo filtro da API e confere também a lista inteira
    function contarProdutosDaCategoria(id) {
        return Promise.all([
            fetch(`${API_BASE}/produtos?categoriaId=${encodeURIComponent(id)}`),
            fetch(`${API_BASE}/produtos`)
        ]).then(respostas => {
            respostas.forEach(resposta => {
                if (!resposta.ok) throw new Error("Erro ao consultar produtos: " + resposta.status);
            });
            return Promise.all(respostas.map(resposta => resposta.json()));
        }).then(([filtrados, todos]) => {
            const ids = new Set();
            (filtrados || []).forEach(produto => ids.add(String(produto.id)));
            (todos || []).forEach(produto => {
                if (String(produto.categoriaId) === String(id)) ids.add(String(produto.id));
            });
            return ids.size;
        });
    }

    function contarFornecedoresDaCategoria(id) {
        return fetch(`${API_BASE}/fornecedores`)
            .then(resposta => {
                if (!resposta.ok) throw new Error("Erro ao consultar fornecedores: " + resposta.status);
                return resposta.json();
            })
            .then(fornecedores => (fornecedores || []).filter(fornecedor =>
                (fornecedor.categoriasFornecidas || []).some(idCategoria => String(idCategoria) === String(id))
            ).length);
    }

    // Bloqueia se houver produtos ou fornecedores ligados (o JSON Server apaga os produtos em cascata)
    function excluirCategoria(categoria) {
        esconderErro();
        Promise.all([contarProdutosDaCategoria(categoria.id), contarFornecedoresDaCategoria(categoria.id)])
            .then(([quantidade, quantidadeFornecedores]) => {
                if (quantidade > 0) {
                    mostrarErro(`Não é possível excluir: há ${quantidade} produto(s) nesta categoria.`);
                    return;
                }
                if (quantidadeFornecedores > 0) {
                    mostrarErro(`Não é possível excluir: ${quantidadeFornecedores} fornecedor(es) fornecem esta categoria. Tire a categoria do cadastro deles antes.`);
                    return;
                }
                const confirmar = confirm(`Deseja realmente excluir a categoria "${categoria.nome}"?`);
                if (!confirmar) return;

                return fetch(`${API_BASE}/categorias/${encodeURIComponent(categoria.id)}`, { method: "DELETE" })
                    .then(resposta => {
                        if (!resposta.ok) throw new Error("Erro ao excluir: " + resposta.status);
                        alert("Categoria excluída com sucesso!");
                        carregarCategorias();
                    });
            })
            .catch(erro => {
                console.error("Erro ao excluir categoria:", erro);
                mostrarErro("Não foi possível excluir a categoria. Verifique se o JSON Server está rodando e tente novamente.");
            });
    }

    // Pesquisa em tempo real por nome ou descrição
    function aplicarFiltro() {
        const textoPesquisa = campoPesquisa.value.trim().toLowerCase();

        const categoriasFiltradas = categoriasCarregadas.filter(categoria => {
            const nome = (categoria.nome || "").toLowerCase();
            const descricao = (categoria.descricao || "").toLowerCase();
            return nome.includes(textoPesquisa) || descricao.includes(textoPesquisa);
        });

        mostrarCategorias(categoriasFiltradas);
    }

    campoPesquisa.addEventListener("input", aplicarFiltro);

    // Inicializa a tela buscando os dados
    carregarCategorias();
});
