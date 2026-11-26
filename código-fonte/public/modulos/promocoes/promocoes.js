// Listagem de promoções. O status é calculado na tela, não é gravado.
document.addEventListener("DOMContentLoaded", function () {
    const MENSAGENS_SUCESSO = {
        cadastrada: "Promoção cadastrada com sucesso.",
        alterada: "Promoção alterada com sucesso."
    };

    const ORDEM_STATUS = { Ativa: 1, Agendada: 2, Encerrada: 3, Cancelada: 4 };
    const CLASSE_STATUS = {
        Ativa: "selo-ativa",
        Agendada: "selo-agendada",
        Encerrada: "selo-encerrada",
        Cancelada: "selo-cancelada"
    };

    const listaPromocoes = document.getElementById("listaPromocoes");
    const mensagem = document.getElementById("mensagem");
    const mensagemErro = document.getElementById("mensagem-erro");
    const mensagemSucesso = document.getElementById("mensagem-sucesso");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const filtroStatus = document.getElementById("filtroStatus");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const btnCadastrar = document.getElementById("btnCadastrar");

    // Cada item: { promocao, produto, lote, status, motivo }
    let itens = [];

    function mostrarErro(texto) {
        mensagemSucesso.style.display = "none";
        mensagemErro.textContent = texto;
        mensagemErro.style.display = "block";
    }

    function mostrarSucesso(texto) {
        mensagemErro.style.display = "none";
        mensagemSucesso.textContent = texto;
        mensagemSucesso.style.display = "block";
    }

    function esconderMensagens() {
        mensagemErro.style.display = "none";
        mensagemSucesso.style.display = "none";
    }

    function buscar(colecao) {
        return fetch(`${API_BASE}/${colecao}`).then(resposta => {
            if (!resposta.ok) throw new Error(`Erro ao carregar ${colecao}: ${resposta.status}`);
            return resposta.json();
        });
    }

    function buscarPorId(lista, id) {
        return lista.find(item => String(item.id) === String(id)) || null;
    }

    function motivoEncerramento(promocao, lote, saldo) {
        const periodo = promocao.periodo || {};
        if (periodo.fim && diasAte(periodo.fim) < 0) return "período terminou";
        if (!lote) return "lote não encontrado";
        if (saldo <= 0) return "lote esgotado";
        if (lote.dataValidade && diasAte(lote.dataValidade) < 0) return "lote vencido";
        return "";
    }

    async function carregarPromocoes() {
        try {
            const [promocoes, produtos, lotes, movimentacoes] = await Promise.all([
                buscar("promocoes"),
                buscar("produtos"),
                buscar("lotes"),
                buscar("movimentacoes")
            ]);

            itens = (promocoes || []).map(promocao => {
                const produto = buscarPorId(produtos || [], promocao.produtoId);
                const lote = buscarPorId(lotes || [], promocao.loteId);
                const saldo = lote ? saldoDoLote(lote, movimentacoes || []) : 0;
                const status = statusPromocao(promocao, saldo, lote ? lote.dataValidade : "");
                const motivo = status === "Encerrada" ? motivoEncerramento(promocao, lote, saldo) : "";
                return { promocao, produto, lote, status, motivo };
            });

            aplicarFiltros();
        } catch (erro) {
            console.error("Erro ao carregar promoções:", erro);
            itens = [];
            listaPromocoes.innerHTML = "";
            mensagem.style.display = "none";
            mostrarErro(
                "Não foi possível carregar as promoções. Verifique se o JSON Server está rodando e clique em Atualizar."
            );
        }
    }

    function nomeProduto(item) {
        return item.produto ? item.produto.nome || "-" : "-";
    }

    function numeroLote(item) {
        return item.lote ? item.lote.numeroLote || String(item.lote.id) : "-";
    }

    function aplicarFiltros() {
        const termo = campoPesquisa.value.trim().toLowerCase();
        const status = filtroStatus.value;

        const filtrados = itens.filter(item => {
            const textoPesquisa = [
                nomeProduto(item),
                numeroLote(item),
                item.promocao.descricao || ""
            ].join(" ").toLowerCase();

            if (termo && !textoPesquisa.includes(termo)) return false;
            if (status && item.status !== status) return false;
            return true;
        });

        // Ordena por status e depois pela data de início
        filtrados.sort((a, b) => {
            const porStatus = (ORDEM_STATUS[a.status] || 9) - (ORDEM_STATUS[b.status] || 9);
            if (porStatus !== 0) return porStatus;
            const inicioA = (a.promocao.periodo && a.promocao.periodo.inicio) || "";
            const inicioB = (b.promocao.periodo && b.promocao.periodo.inicio) || "";
            return inicioA.localeCompare(inicioB);
        });

        mostrarPromocoes(filtrados);
    }

    function adicionarCelula(linha, valor) {
        const celula = document.createElement("td");
        celula.textContent = valor === undefined || valor === null || valor === "" ? "-" : valor;
        linha.appendChild(celula);
        return celula;
    }

    function adicionarDetalhe(celula, texto) {
        if (!texto) return;
        const detalhe = document.createElement("small");
        detalhe.className = "detalhe-celula";
        detalhe.textContent = texto;
        celula.appendChild(detalhe);
    }

    function formatarDesconto(valor) {
        const numero = Number(valor);
        if (!Number.isFinite(numero)) return "-";
        return numero.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
    }

    function formatarPeriodo(periodo) {
        if (!periodo || !periodo.inicio || !periodo.fim) return "-";
        return `${formatarData(periodo.inicio)} a ${formatarData(periodo.fim)}`;
    }

    function mostrarPromocoes(lista) {
        listaPromocoes.innerHTML = "";

        if (lista.length === 0) {
            mensagem.textContent = "Nenhuma promoção encontrada.";
            mensagem.style.display = "block";
            return;
        }

        mensagem.style.display = "none";

        lista.forEach(item => {
            const promocao = item.promocao;
            const linha = document.createElement("tr");

            adicionarCelula(linha, nomeProduto(item));

            const celulaLote = adicionarCelula(linha, numeroLote(item));
            celulaLote.classList.add("celula-lote");
            if (item.lote && item.lote.dataValidade) {
                adicionarDetalhe(celulaLote, "vence " + formatarData(item.lote.dataValidade));
            }

            adicionarCelula(linha, promocao.descricao);

            const celulaOriginal = adicionarCelula(linha, formatarMoeda(promocao.precoOriginal));
            celulaOriginal.classList.add("preco-original");

            adicionarCelula(linha, formatarDesconto(promocao.desconto));

            const celulaPromocional = adicionarCelula(linha, formatarMoeda(promocao.precoPromocional));
            celulaPromocional.classList.add("preco-promocional");

            adicionarCelula(linha, formatarPeriodo(promocao.periodo));

            const celulaStatus = document.createElement("td");
            const selo = document.createElement("span");
            selo.className = "selo " + (CLASSE_STATUS[item.status] || "");
            selo.textContent = item.status;
            celulaStatus.appendChild(selo);
            adicionarDetalhe(celulaStatus, item.motivo);
            linha.appendChild(celulaStatus);

            const celulaEditar = document.createElement("td");
            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "btn-editar";
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => {
                window.location.href = `form.html?id=${encodeURIComponent(promocao.id)}`;
            });
            celulaEditar.appendChild(btnEditar);
            linha.appendChild(celulaEditar);

            const celulaExcluir = document.createElement("td");
            const btnExcluir = document.createElement("button");
            btnExcluir.type = "button";
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "Excluir";
            btnExcluir.addEventListener("click", () => excluirPromocao(item));
            celulaExcluir.appendChild(btnExcluir);
            linha.appendChild(celulaExcluir);

            listaPromocoes.appendChild(linha);
        });
    }

    // Nenhuma outra coleção depende de promoções
    async function excluirPromocao(item) {
        esconderMensagens();

        const descricao = item.promocao.descricao ? ` "${item.promocao.descricao}"` : "";
        const confirmar = window.confirm(
            `Deseja realmente excluir a promoção${descricao} de ${nomeProduto(item)}?`
        );
        if (!confirmar) return;

        try {
            const resposta = await fetch(
                `${API_BASE}/promocoes/${encodeURIComponent(item.promocao.id)}`,
                { method: "DELETE" }
            );
            if (!resposta.ok) throw new Error("Erro ao excluir: " + resposta.status);

            // Se a recarga falhar, o erro substitui esta mensagem
            mostrarSucesso("Promoção excluída com sucesso.");
            await carregarPromocoes();
        } catch (erro) {
            console.error("Erro ao excluir promoção:", erro);
            mostrarErro(
                "Não foi possível excluir a promoção. Verifique se o JSON Server está rodando e tente novamente."
            );
        }
    }

    campoPesquisa.addEventListener("input", aplicarFiltros);
    filtroStatus.addEventListener("change", aplicarFiltros);

    btnAtualizar.addEventListener("click", () => {
        esconderMensagens();
        carregarPromocoes();
    });

    btnCadastrar.addEventListener("click", () => {
        window.location.href = "form.html";
    });

    // Tira o parâmetro da URL para a mensagem não repetir ao recarregar
    const sucesso = new URLSearchParams(window.location.search).get("sucesso");
    if (MENSAGENS_SUCESSO[sucesso]) {
        mostrarSucesso(MENSAGENS_SUCESSO[sucesso]);
        window.history.replaceState(null, "", window.location.pathname);
    }

    carregarPromocoes();
});
