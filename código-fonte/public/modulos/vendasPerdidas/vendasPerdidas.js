// Listagem de vendas perdidas. O ranking conta só as pendentes.
document.addEventListener("DOMContentLoaded", function () {
    const MENSAGENS_SUCESSO = {
        cadastrada: "Venda perdida registrada com sucesso.",
        alterada: "Venda perdida alterada com sucesso."
    };

    const NOMES_MESES = [
        "janeiro", "fevereiro", "março", "abril", "maio", "junho",
        "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
    ];

    const TAMANHO_RANKING = 5;

    const listaVendas = document.getElementById("listaVendas");
    const mensagem = document.getElementById("mensagem");
    const mensagemErro = document.getElementById("mensagem-erro");
    const mensagemSucesso = document.getElementById("mensagem-sucesso");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const filtroSituacao = document.getElementById("filtroSituacao");
    const filtroMes = document.getElementById("filtroMes");
    const valorTotalMes = document.getElementById("valorTotalMes");
    const detalheTotalMes = document.getElementById("detalheTotalMes");
    const ranking = document.getElementById("ranking");
    const rankingVazio = document.getElementById("rankingVazio");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const btnCadastrar = document.getElementById("btnCadastrar");

    let vendas = [];
    let produtos = [];
    let fornecedores = [];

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

    function temProduto(venda) {
        return venda.produtoId !== undefined && venda.produtoId !== null && venda.produtoId !== "";
    }

    function numero(valor) {
        const n = Number(valor);
        return Number.isFinite(n) ? n : 0;
    }

    function arredondar2(valor) {
        return Math.round((valor + Number.EPSILON) * 100) / 100;
    }

    // Tira acentos e espaços repetidos para agrupar e pesquisar
    function normalizar(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim();
    }

    // "2026-11" -> "novembro/2026"
    function rotuloMes(anoMes) {
        const partes = anoMes.split("-");
        return `${NOMES_MESES[Number(partes[1]) - 1]}/${partes[0]}`;
    }

    async function carregarVendas() {
        try {
            const [listaVendasApi, listaProdutos, listaFornecedores] = await Promise.all([
                buscar("vendasPerdidas"),
                buscar("produtos"),
                buscar("fornecedores")
            ]);
            vendas = listaVendasApi || [];
            produtos = listaProdutos || [];
            fornecedores = listaFornecedores || [];

            preencherMeses();
            atualizarTotalMes();
            montarRanking();
            aplicarFiltros();
        } catch (erro) {
            console.error("Erro ao carregar vendas perdidas:", erro);
            vendas = [];
            listaVendas.innerHTML = "";
            ranking.innerHTML = "";
            rankingVazio.style.display = "none";
            valorTotalMes.textContent = "-";
            detalheTotalMes.textContent = "";
            mensagem.style.display = "none";
            mostrarErro(
                "Não foi possível carregar as vendas perdidas. Verifique se o JSON Server está rodando e clique em Atualizar."
            );
        }
    }

    // Meses dos dados mais o mês atual, do mais recente ao mais antigo
    function preencherMeses() {
        const mesAtual = hojeISO().slice(0, 7);
        const escolhido = filtroMes.value || mesAtual;
        const meses = new Set([mesAtual]);
        vendas.forEach(venda => {
            if (/^\d{4}-\d{2}/.test(String(venda.data || ""))) meses.add(String(venda.data).slice(0, 7));
        });

        filtroMes.innerHTML = "";
        Array.from(meses).sort().reverse().forEach(anoMes => {
            const opcao = document.createElement("option");
            opcao.value = anoMes;
            opcao.textContent = rotuloMes(anoMes);
            filtroMes.appendChild(opcao);
        });
        filtroMes.value = meses.has(escolhido) ? escolhido : mesAtual;
    }

    function atualizarTotalMes() {
        const anoMes = filtroMes.value;
        const doMes = vendas.filter(venda => String(venda.data || "").slice(0, 7) === anoMes);
        const total = arredondar2(doMes.reduce((soma, venda) => soma + numero(venda.valorEstimado), 0));
        const pendentes = doMes.filter(venda => venda.status === "pendente").length;

        valorTotalMes.textContent = formatarMoeda(total);
        if (doMes.length === 0) {
            detalheTotalMes.textContent = "Nenhuma venda perdida registrada neste mês.";
        } else {
            const registros = doMes.length === 1 ? "1 registro" : `${doMes.length} registros`;
            const textoPendentes = pendentes === 1 ? "1 pendente" : `${pendentes} pendentes`;
            detalheTotalMes.textContent = `${registros} no mês (${textoPendentes}).`;
        }
    }

    // Agrupa por produtoId ou, fora do catálogo, pelo nome
    function agruparPendentes() {
        const grupos = new Map();

        vendas.filter(venda => venda.status === "pendente").forEach(venda => {
            const chave = temProduto(venda) ? "produto:" + String(venda.produtoId) : "nome:" + normalizar(venda.nomeProduto);
            if (!grupos.has(chave)) {
                const produto = temProduto(venda) ? buscarPorId(produtos, venda.produtoId) : null;
                grupos.set(chave, {
                    nome: produto ? produto.nome : venda.nomeProduto,
                    produto: produto,
                    foraDoCatalogo: !temProduto(venda),
                    quantidade: 0,
                    registros: 0,
                    valor: 0
                });
            }
            const grupo = grupos.get(chave);
            grupo.quantidade += numero(venda.quantidade);
            grupo.registros += 1;
            grupo.valor += numero(venda.valorEstimado);
        });

        return Array.from(grupos.values()).sort((a, b) =>
            b.quantidade - a.quantidade || b.valor - a.valor || String(a.nome).localeCompare(String(b.nome), "pt-BR")
        );
    }

    function criarElemento(tag, classe, texto) {
        const elemento = document.createElement(tag);
        if (classe) elemento.className = classe;
        if (texto !== undefined) elemento.textContent = texto;
        return elemento;
    }

    function montarRanking() {
        const grupos = agruparPendentes().slice(0, TAMANHO_RANKING);
        ranking.innerHTML = "";

        if (grupos.length === 0) {
            rankingVazio.style.display = "block";
            return;
        }
        rankingVazio.style.display = "none";

        const maior = Math.max(...grupos.map(grupo => grupo.quantidade), 1);

        grupos.forEach(grupo => {
            const item = criarElemento("li", "ranking-item");

            const topo = criarElemento("div", "ranking-topo");
            const nome = criarElemento("span", "ranking-nome", grupo.nome || "-");
            topo.appendChild(nome);
            if (grupo.foraDoCatalogo) topo.appendChild(criarElemento("span", "selo selo-fora", "fora do catálogo"));
            item.appendChild(topo);

            const trilho = criarElemento("div", "ranking-trilho");
            const barra = criarElemento("div", "ranking-barra");
            barra.style.width = `${Math.max((grupo.quantidade / maior) * 100, 2)}%`;
            trilho.appendChild(barra);
            item.appendChild(trilho);

            const unidades = grupo.quantidade === 1 ? "1 unidade" : `${grupo.quantidade} unidades`;
            const registros = grupo.registros === 1 ? "1 registro" : `${grupo.registros} registros`;
            item.appendChild(criarElemento(
                "small", "ranking-detalhe",
                `${unidades} procuradas · ${registros} · ${formatarMoeda(arredondar2(grupo.valor))} estimados`
            ));

            // Mostra o fornecedor para facilitar o pedido
            const fornecedor = grupo.produto ? buscarPorId(fornecedores, grupo.produto.fornecedorId) : null;
            if (fornecedor) {
                const contato = [fornecedor.razaoSocial, fornecedor.telefone].filter(Boolean).join(" · ");
                item.appendChild(criarElemento("small", "ranking-fornecedor", "Fornecedor: " + contato));
            }

            ranking.appendChild(item);
        });
    }

    function aplicarFiltros() {
        const termo = normalizar(campoPesquisa.value);
        const situacao = filtroSituacao.value;

        const filtradas = vendas.filter(venda => {
            if (situacao && venda.status !== situacao) return false;
            if (termo) {
                const texto = normalizar(`${venda.nomeProduto || ""} ${venda.motivo || ""}`);
                if (!texto.includes(termo)) return false;
            }
            return true;
        });

        filtradas.sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")));

        mostrarVendas(filtradas);
    }

    function adicionarCelula(linha, valor) {
        const celula = document.createElement("td");
        celula.textContent = valor === undefined || valor === null || valor === "" ? "-" : valor;
        linha.appendChild(celula);
        return celula;
    }

    function adicionarBotao(linha, texto, classe, acao) {
        const celula = document.createElement("td");
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = classe;
        botao.textContent = texto;
        botao.addEventListener("click", acao);
        celula.appendChild(botao);
        linha.appendChild(celula);
    }

    function mostrarVendas(lista) {
        listaVendas.innerHTML = "";

        if (lista.length === 0) {
            mensagem.textContent = filtroSituacao.value === "pendente" && !campoPesquisa.value.trim()
                ? "Nenhuma venda perdida pendente."
                : "Nenhuma venda perdida encontrada.";
            mensagem.style.display = "block";
            return;
        }
        mensagem.style.display = "none";

        lista.forEach(venda => {
            const linha = document.createElement("tr");
            const pendente = venda.status === "pendente";

            const celulaData = adicionarCelula(linha, formatarData(venda.data));
            celulaData.classList.add("celula-data");

            const celulaProduto = adicionarCelula(linha, venda.nomeProduto);
            if (!temProduto(venda)) {
                celulaProduto.appendChild(document.createTextNode(" "));
                celulaProduto.appendChild(criarElemento("span", "selo selo-fora", "fora do catálogo"));
            }

            adicionarCelula(linha, String(numero(venda.quantidade)));

            const celulaValor = adicionarCelula(linha, formatarMoeda(venda.valorEstimado));
            celulaValor.classList.add("celula-valor");

            adicionarCelula(linha, venda.motivo);

            const celulaSituacao = document.createElement("td");
            celulaSituacao.appendChild(criarElemento(
                "span",
                "selo " + (pendente ? "selo-pendente" : "selo-pedido"),
                pendente ? "Pendente" : "Pedido efetuado"
            ));
            linha.appendChild(celulaSituacao);

            if (pendente) {
                adicionarBotao(linha, "Pedido efetuado ao fornecedor", "btn-pedido",
                    () => alterarSituacao(venda, "pedido_efetuado"));
            } else {
                adicionarBotao(linha, "Reabrir", "btn-reabrir", () => alterarSituacao(venda, "pendente"));
            }

            adicionarBotao(linha, "Editar", "btn-editar", () => {
                window.location.href = `form.html?id=${encodeURIComponent(venda.id)}`;
            });

            adicionarBotao(linha, "Excluir", "btn-excluir", () => excluirVenda(venda));

            listaVendas.appendChild(linha);
        });
    }

    // Marca como pedido efetuado (arquiva) ou reabre a pendência
    async function alterarSituacao(venda, novoStatus) {
        esconderMensagens();
        try {
            const resposta = await fetch(`${API_BASE}/vendasPerdidas/${encodeURIComponent(venda.id)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: novoStatus })
            });
            if (!resposta.ok) throw new Error("Erro ao alterar a situação: " + resposta.status);

            // Se a recarga falhar, o erro substitui esta mensagem
            mostrarSucesso(novoStatus === "pedido_efetuado"
                ? `Pedido ao fornecedor registrado para "${venda.nomeProduto}". A pendência foi arquivada.`
                : `A venda perdida de "${venda.nomeProduto}" voltou a ficar pendente.`);
            await carregarVendas();
        } catch (erro) {
            console.error("Erro ao alterar a situação da venda perdida:", erro);
            mostrarErro("Não foi possível alterar a situação. Verifique se o JSON Server está rodando e tente novamente.");
        }
    }

    // Nenhuma outra coleção depende de vendas perdidas
    async function excluirVenda(venda) {
        esconderMensagens();

        const confirmar = window.confirm(
            `Deseja realmente excluir a venda perdida de "${venda.nomeProduto}" (${formatarData(venda.data)})?`
        );
        if (!confirmar) return;

        try {
            const resposta = await fetch(`${API_BASE}/vendasPerdidas/${encodeURIComponent(venda.id)}`, {
                method: "DELETE"
            });
            if (!resposta.ok) throw new Error("Erro ao excluir: " + resposta.status);

            // Se a recarga falhar, o erro substitui esta mensagem
            mostrarSucesso("Venda perdida excluída com sucesso.");
            await carregarVendas();
        } catch (erro) {
            console.error("Erro ao excluir venda perdida:", erro);
            mostrarErro("Não foi possível excluir a venda perdida. Verifique se o JSON Server está rodando e tente novamente.");
        }
    }

    campoPesquisa.addEventListener("input", aplicarFiltros);
    filtroSituacao.addEventListener("change", aplicarFiltros);
    filtroMes.addEventListener("change", atualizarTotalMes);

    btnAtualizar.addEventListener("click", () => {
        esconderMensagens();
        carregarVendas();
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

    carregarVendas();
});
