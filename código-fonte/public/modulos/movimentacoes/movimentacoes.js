document.addEventListener("DOMContentLoaded", function () {
    const API_URL = "http://localhost:3000";

    // Textos exibidos para os valores gravados no db.json
    const NOMES_TIPO = {
        entrada: "Entrada",
        saida: "Saída"
    };

    const NOMES_MOTIVO = {
        compra: "Compra",
        venda: "Venda",
        descarte_vencimento: "Descarte por vencimento",
        avaria: "Avaria",
        consumo_interno: "Consumo interno"
    };

    const listaMovimentacoes = document.getElementById("listaMovimentacoes");
    const mensagem = document.getElementById("mensagem");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const btnCadastrar = document.getElementById("btnCadastrar");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const filtroTipo = document.getElementById("filtroTipo");
    const filtroProduto = document.getElementById("filtroProduto");
    const filtroLote = document.getElementById("filtroLote");
    const filtroDataInicio = document.getElementById("filtroDataInicio");
    const filtroDataFim = document.getElementById("filtroDataFim");

    let movimentacoesCarregadas = [];
    let produtosCarregados = [];
    let lotesCarregados = [];

    // Busca movimentações, produtos e lotes na API
    async function carregarMovimentacoes() {
        try {
            const [respostaMovimentacoes, respostaProdutos, respostaLotes] =
                await Promise.all([
                    fetch(`${API_URL}/movimentacoes`),
                    fetch(`${API_URL}/produtos`),
                    fetch(`${API_URL}/lotes`)
                ]);

            if (!respostaMovimentacoes.ok || !respostaProdutos.ok || !respostaLotes.ok) {
                throw new Error("Erro de comunicação com a API.");
            }

            movimentacoesCarregadas = await respostaMovimentacoes.json();
            produtosCarregados = await respostaProdutos.json();
            lotesCarregados = await respostaLotes.json();

            preencherFiltroProduto();
            preencherFiltroLote();
            aplicarFiltros();

        } catch (erro) {
            console.error("Erro ao carregar movimentações:", erro);

            listaMovimentacoes.innerHTML = "";

            mensagem.textContent =
                "Não foi possível carregar as movimentações. Verifique o JSON Server.";
            mensagem.style.display = "block";
        }
    }

    // Localiza o lote da movimentação (ids podem estar como número ou texto)
    function obterLote(movimentacao) {
        return lotesCarregados.find(function (lote) {
            return String(lote.id) === String(movimentacao.loteId);
        });
    }

    // Id do produto da movimentação; se não houver, usa o produto do lote
    function obterProdutoId(movimentacao) {
        if (movimentacao.produtoId !== undefined && movimentacao.produtoId !== null) {
            return movimentacao.produtoId;
        }

        const lote = obterLote(movimentacao);
        return lote ? lote.produtoId : null;
    }

    function obterNomeProduto(movimentacao) {
        const produtoId = obterProdutoId(movimentacao);

        const produto = produtosCarregados.find(function (item) {
            return String(item.id) === String(produtoId);
        });

        return produto ? produto.nome : "-";
    }

    function obterNumeroLote(movimentacao) {
        const lote = obterLote(movimentacao);
        return lote ? lote.numeroLote : "-";
    }

    // Converte AAAA-MM-DD para DD/MM/AAAA
    function formatarData(data) {
        if (!data) return "-";

        const partes = data.split("-");

        if (partes.length !== 3) return data;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    // Recria as opções de um select, mantendo a opção "Todos"
    function preencherSelect(select, opcoes) {
        const valorAtual = select.value;

        select.innerHTML = "";

        const opcaoTodos = document.createElement("option");
        opcaoTodos.value = "";
        opcaoTodos.textContent = "Todos";
        select.appendChild(opcaoTodos);

        opcoes.forEach(function (item) {
            const opcao = document.createElement("option");
            opcao.value = item.valor;
            opcao.textContent = item.texto;
            select.appendChild(opcao);
        });

        // Mantém a seleção se ela ainda existir
        const aindaExiste = opcoes.some(function (item) {
            return item.valor === valorAtual;
        });

        select.value = aindaExiste ? valorAtual : "";
    }

    function preencherFiltroProduto() {
        const opcoes = produtosCarregados.map(function (produto) {
            return { valor: String(produto.id), texto: produto.nome || "-" };
        });

        preencherSelect(filtroProduto, opcoes);
    }

    // Lista os lotes; com um produto escolhido, só os lotes dele
    function preencherFiltroLote() {
        const produtoEscolhido = filtroProduto.value;

        const opcoes = lotesCarregados
            .filter(function (lote) {
                return !produtoEscolhido || String(lote.produtoId) === produtoEscolhido;
            })
            .map(function (lote) {
                return { valor: String(lote.id), texto: lote.numeroLote || String(lote.id) };
            });

        preencherSelect(filtroLote, opcoes);
    }

    // Aplica pesquisa e filtros e mostra o resultado, da mais recente para a mais antiga
    function aplicarFiltros() {
        const termo = campoPesquisa.value.trim().toLowerCase();
        const tipo = filtroTipo.value;
        const produtoId = filtroProduto.value;
        const loteId = filtroLote.value;
        const dataInicio = filtroDataInicio.value;
        const dataFim = filtroDataFim.value;

        const filtradas = movimentacoesCarregadas.filter(function (movimentacao) {
            const textoPesquisa = [
                obterNumeroLote(movimentacao),
                obterNomeProduto(movimentacao)
            ].join(" ").toLowerCase();

            if (termo && !textoPesquisa.includes(termo)) return false;
            if (tipo && movimentacao.tipo !== tipo) return false;
            if (produtoId && String(obterProdutoId(movimentacao)) !== produtoId) return false;
            if (loteId && String(movimentacao.loteId) !== loteId) return false;

            // As datas estão no formato AAAA-MM-DD, então dá para comparar como texto
            if (dataInicio && (movimentacao.data || "") < dataInicio) return false;
            if (dataFim && (movimentacao.data || "") > dataFim) return false;

            return true;
        });

        filtradas.sort(function (a, b) {
            return (b.data || "").localeCompare(a.data || "");
        });

        mostrarMovimentacoes(filtradas);
    }

    // Monta as linhas da tabela
    function mostrarMovimentacoes(movimentacoes) {
        listaMovimentacoes.innerHTML = "";

        if (movimentacoes.length === 0) {
            mensagem.textContent = "Nenhuma movimentação encontrada.";
            mensagem.style.display = "block";
            return;
        }

        mensagem.style.display = "none";

        movimentacoes.forEach(function (movimentacao) {
            const linha = document.createElement("tr");

            adicionarCelula(linha, obterNomeProduto(movimentacao));
            adicionarCelula(linha, obterNumeroLote(movimentacao));

            // Tipo em texto colorido: verde para entrada, vermelho para saída
            const celulaTipo = adicionarCelula(
                linha,
                NOMES_TIPO[movimentacao.tipo] || movimentacao.tipo
            );

            if (movimentacao.tipo === "entrada") {
                celulaTipo.classList.add("tipo-entrada");
            } else if (movimentacao.tipo === "saida") {
                celulaTipo.classList.add("tipo-saida");
            }

            adicionarCelula(linha, movimentacao.quantidade);
            adicionarCelula(linha, formatarData(movimentacao.data));
            adicionarCelula(linha, NOMES_MOTIVO[movimentacao.motivo] || movimentacao.motivo);
            adicionarCelula(linha, movimentacao.responsavel);

            // Coluna do botão Editar
            const celulaEditar = document.createElement("td");
            const btnEditar = document.createElement("button");

            btnEditar.type = "button";
            btnEditar.className = "btn-editar";
            btnEditar.textContent = "Editar";

            btnEditar.addEventListener("click", function () {
                window.location.href =
                    `form.html?id=${encodeURIComponent(movimentacao.id)}`;
            });

            celulaEditar.appendChild(btnEditar);
            linha.appendChild(celulaEditar);

            // Coluna do botão Excluir
            const celulaExcluir = document.createElement("td");
            const btnExcluir = document.createElement("button");

            btnExcluir.type = "button";
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "X";
            btnExcluir.setAttribute("aria-label", "Excluir movimentação");

            btnExcluir.addEventListener("click", function () {
                excluirMovimentacao(movimentacao.id);
            });

            celulaExcluir.appendChild(btnExcluir);
            linha.appendChild(celulaExcluir);

            listaMovimentacoes.appendChild(linha);
        });
    }

    // Cria uma célula de texto e devolve para permitir ajustes de estilo
    function adicionarCelula(linha, valor) {
        const celula = document.createElement("td");

        celula.textContent = valor === undefined || valor === null || valor === "" ? "-" : valor;
        linha.appendChild(celula);

        return celula;
    }

    // Exclui uma movimentação após confirmação
    async function excluirMovimentacao(id) {
        const confirmar = window.confirm(
            "Deseja realmente excluir esta movimentação?"
        );

        if (!confirmar) {
            return;
        }

        try {
            const resposta = await fetch(
                `${API_URL}/movimentacoes/${encodeURIComponent(id)}`,
                { method: "DELETE" }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível excluir a movimentação.");
            }

            await carregarMovimentacoes();
            window.alert("Movimentação excluída com sucesso!");
        } catch (erro) {
            console.error("Erro ao excluir movimentação:", erro);
            window.alert(
                "Não foi possível excluir a movimentação. Verifique o servidor."
            );
        }
    }

    // Pesquisa e filtros atualizam a tabela na hora
    campoPesquisa.addEventListener("input", aplicarFiltros);
    filtroTipo.addEventListener("change", aplicarFiltros);
    filtroLote.addEventListener("change", aplicarFiltros);
    filtroDataInicio.addEventListener("change", aplicarFiltros);
    filtroDataFim.addEventListener("change", aplicarFiltros);

    // Ao trocar o produto, o filtro de lote passa a mostrar só os lotes dele
    filtroProduto.addEventListener("change", function () {
        preencherFiltroLote();
        aplicarFiltros();
    });

    btnAtualizar.addEventListener("click", carregarMovimentacoes);

    btnCadastrar.addEventListener("click", function () {
        window.location.href = "form.html";
    });

    // Inicializa a tela
    carregarMovimentacoes();
});
