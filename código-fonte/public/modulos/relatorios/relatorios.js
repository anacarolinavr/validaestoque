// Perda é saída por vencimento ou avaria; o valor usa o preço de venda atual do produto
document.addEventListener("DOMContentLoaded", function () {
    const MOTIVOS_PERDA = ["descarte_vencimento", "avaria"];
    const NOME_MOTIVO = {
        descarte_vencimento: "Descarte por vencimento",
        avaria: "Avaria"
    };
    const CLASSE_MOTIVO = {
        descarte_vencimento: "barra-vencimento",
        avaria: "barra-avaria"
    };
    const NOMES_MESES = [
        "janeiro", "fevereiro", "março", "abril", "maio", "junho",
        "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
    ];
    const ATALHO_PADRAO = "90";

    const dataInicial = document.getElementById("dataInicial");
    const dataFinal = document.getElementById("dataFinal");
    const botoesAtalho = document.querySelectorAll(".btn-atalho");
    const btnAtualizar = document.getElementById("btnAtualizar");
    const btnImprimir = document.getElementById("btnImprimir");
    const textoPeriodo = document.getElementById("textoPeriodo");
    const avisoPeriodo = document.getElementById("avisoPeriodo");
    const mensagemErro = document.getElementById("mensagem-erro");
    const conteudoRelatorio = document.getElementById("conteudoRelatorio");
    const campoPesquisa = document.getElementById("campoPesquisa");

    let produtos = [];
    let lotes = [];
    let movimentacoes = [];
    let vendasPerdidas = [];

    // Usado pela pesquisa do histórico
    let perdasDoPeriodo = [];

    function buscar(colecao) {
        return fetch(`${API_BASE}/${colecao}`).then(resposta => {
            if (!resposta.ok) throw new Error(`Erro ao carregar ${colecao}: ${resposta.status}`);
            return resposta.json();
        });
    }

    function buscarPorId(lista, id) {
        return lista.find(item => String(item.id) === String(id)) || null;
    }

    function somarDias(iso, dias) {
        const partes = iso.split("-").map(Number);
        const data = new Date(partes[0], partes[1] - 1, partes[2] + dias);
        return [
            data.getFullYear(),
            String(data.getMonth() + 1).padStart(2, "0"),
            String(data.getDate()).padStart(2, "0")
        ].join("-");
    }

    function ultimoDiaDoMes(iso) {
        const partes = iso.split("-").map(Number);
        const data = new Date(partes[0], partes[1], 0);
        return iso.slice(0, 8) + String(data.getDate()).padStart(2, "0");
    }

    // "2026-11" -> "novembro/2026"
    function nomeDoMes(anoMes) {
        const partes = anoMes.split("-");
        return NOMES_MESES[Number(partes[1]) - 1] + "/" + partes[0];
    }

    function formatarQuantidade(valor) {
        return (Number(valor) || 0).toLocaleString("pt-BR");
    }

    function formatarPercentual(parte, total) {
        if (!total) return "0%";
        return (parte / total * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
    }

    function textoItens(quantidade) {
        return formatarQuantidade(quantidade) + (quantidade === 1 ? " item" : " itens");
    }

    function largura(valor, maximo) {
        if (!maximo || valor <= 0) return "0%";
        return Math.max(2, valor / maximo * 100) + "%";
    }

    function adicionarCelula(linha, valor, tag) {
        const celula = document.createElement(tag || "td");
        celula.textContent = valor === undefined || valor === null || valor === "" ? "-" : valor;
        linha.appendChild(celula);
        return celula;
    }

    function criarBarra(rotulo, valorTexto, larguraTexto, classe) {
        const item = document.createElement("div");
        item.className = "barra-item";

        const nome = document.createElement("span");
        nome.className = "barra-rotulo";
        nome.textContent = rotulo;

        const trilho = document.createElement("div");
        trilho.className = "barra-trilho";
        const barra = document.createElement("div");
        barra.className = "barra " + (classe || "");
        barra.style.width = larguraTexto;
        trilho.appendChild(barra);

        const valor = document.createElement("span");
        valor.className = "barra-valor";
        valor.textContent = valorTexto;

        item.appendChild(nome);
        item.appendChild(trilho);
        item.appendChild(valor);
        return item;
    }

    function mostrarErro(texto) {
        mensagemErro.textContent = texto;
        mensagemErro.style.display = "block";
    }

    function esconderErro() {
        mensagemErro.style.display = "none";
    }

    function aplicarAtalho(atalho) {
        const hoje = hojeISO();
        if (atalho === "mes") {
            dataInicial.value = hoje.slice(0, 8) + "01";
            dataFinal.value = ultimoDiaDoMes(hoje);
        } else if (atalho === "30") {
            dataInicial.value = somarDias(hoje, -29);
            dataFinal.value = hoje;
        } else if (atalho === "90") {
            dataInicial.value = somarDias(hoje, -89);
            dataFinal.value = hoje;
        } else {
            dataInicial.value = "";
            dataFinal.value = "";
        }
        marcarAtalho(atalho);
        montarPerdas();
    }

    function marcarAtalho(atalho) {
        botoesAtalho.forEach(botao => {
            const ativo = botao.dataset.atalho === atalho;
            botao.classList.toggle("ativo", ativo);
            botao.setAttribute("aria-pressed", ativo ? "true" : "false");
        });
    }

    function dentroDoPeriodo(data, inicio, fim) {
        const dia = String(data || "").slice(0, 10);
        if (!dia) return false;
        if (inicio && dia < inicio) return false;
        if (fim && dia > fim) return false;
        return true;
    }

    function descreverPeriodo(inicio, fim) {
        if (!inicio && !fim) return "Período exibido: todas as datas.";
        if (inicio && !fim) return `Período exibido: a partir de ${formatarData(inicio)}.`;
        if (!inicio && fim) return `Período exibido: até ${formatarData(fim)}.`;
        return `Período exibido: ${formatarData(inicio)} a ${formatarData(fim)}.`;
    }

    async function carregarDados() {
        esconderErro();
        try {
            const resultado = await Promise.all([
                buscar("produtos"),
                buscar("lotes"),
                buscar("movimentacoes"),
                buscar("vendasPerdidas")
            ]);
            produtos = resultado[0] || [];
            lotes = resultado[1] || [];
            movimentacoes = resultado[2] || [];
            vendasPerdidas = resultado[3] || [];

            conteudoRelatorio.style.display = "";
            montarPerdas();
            montarVendasPerdidas();
        } catch (erro) {
            console.error("Erro ao carregar relatórios:", erro);
            conteudoRelatorio.style.display = "none";
            mostrarErro(
                "Não foi possível carregar os relatórios. Verifique se o JSON Server está rodando e clique em Atualizar."
            );
        }
    }

    function montarItemPerda(movimentacao) {
        const produto = buscarPorId(produtos, movimentacao.produtoId);
        const lote = buscarPorId(lotes, movimentacao.loteId);
        const quantidade = Number(movimentacao.quantidade) || 0;
        const preco = produto ? Number(produto.precoVenda) || 0 : 0;
        return {
            movimentacao,
            produto,
            chaveProduto: String(movimentacao.produtoId),
            nomeProduto: produto ? produto.nome || "-" : "Produto não encontrado",
            categoria: produto ? produto.categoria || "-" : "-",
            numeroLote: lote ? lote.numeroLote || String(lote.id) : "-",
            motivo: movimentacao.motivo,
            quantidade,
            valor: quantidade * preco,
            data: String(movimentacao.data || "").slice(0, 10)
        };
    }

    function montarPerdas() {
        const inicio = dataInicial.value;
        const fim = dataFinal.value;

        textoPeriodo.textContent = descreverPeriodo(inicio, fim);

        let periodoValido = true;
        if (inicio && fim && inicio > fim) {
            periodoValido = false;
            avisoPeriodo.textContent = "A data inicial é maior que a data final. Ajuste o período.";
            avisoPeriodo.style.display = "block";
        } else {
            avisoPeriodo.style.display = "none";
        }

        const saidasNoPeriodo = periodoValido
            ? movimentacoes.filter(m => m.tipo === "saida" && dentroDoPeriodo(m.data, inicio, fim))
            : [];

        perdasDoPeriodo = saidasNoPeriodo
            .filter(m => MOTIVOS_PERDA.includes(m.motivo))
            .map(montarItemPerda);

        // Mais recente primeiro
        perdasDoPeriodo.sort((a, b) => {
            const porData = b.data.localeCompare(a.data);
            if (porData !== 0) return porData;
            return String(b.movimentacao.id).localeCompare(String(a.movimentacao.id), "pt-BR", { numeric: true });
        });

        const consumo = saidasNoPeriodo
            .filter(m => m.motivo === "consumo_interno")
            .reduce((soma, m) => soma + (Number(m.quantidade) || 0), 0);

        mostrarResumo(perdasDoPeriodo, consumo);
        mostrarPorMotivo(perdasDoPeriodo);
        mostrarPorMes(perdasDoPeriodo);
        mostrarRankingVencimento(perdasDoPeriodo);
        mostrarHistorico();
    }

    function somar(lista, campo) {
        return lista.reduce((soma, item) => soma + item[campo], 0);
    }

    function mostrarResumo(perdas, consumo) {
        const vencimento = perdas.filter(p => p.motivo === "descarte_vencimento");
        const avaria = perdas.filter(p => p.motivo === "avaria");
        const totalItens = somar(perdas, "quantidade");
        const totalProdutos = new Set(perdas.map(p => p.chaveProduto)).size;

        document.getElementById("cardTotalValor").textContent = formatarMoeda(somar(perdas, "valor"));
        document.getElementById("cardTotalItens").textContent = formatarQuantidade(totalItens);
        document.getElementById("cardTotalProdutos").textContent =
            totalProdutos === 1 ? "de 1 produto" : `de ${totalProdutos} produtos`;
        document.getElementById("cardVencimentoValor").textContent = formatarMoeda(somar(vencimento, "valor"));
        document.getElementById("cardVencimentoItens").textContent = textoItens(somar(vencimento, "quantidade"));
        document.getElementById("cardAvariaValor").textContent = formatarMoeda(somar(avaria, "valor"));
        document.getElementById("cardAvariaItens").textContent = textoItens(somar(avaria, "quantidade"));

        const notaConsumo = document.getElementById("notaConsumo");
        if (consumo > 0) {
            notaConsumo.textContent =
                `Consumo interno no período (não entra nas perdas): ${textoItens(consumo)}.`;
            notaConsumo.style.display = "";
        } else {
            notaConsumo.style.display = "none";
        }
    }

    function mostrarPorMotivo(perdas) {
        const barras = document.getElementById("barrasMotivo");
        const lista = document.getElementById("listaMotivo");
        const rodape = document.getElementById("totalMotivo");
        const tabela = document.getElementById("tabelaMotivo");
        const vazio = document.getElementById("vazioMotivo");

        barras.innerHTML = "";
        lista.innerHTML = "";
        rodape.innerHTML = "";

        if (perdas.length === 0) {
            vazio.style.display = "block";
            tabela.style.display = "none";
            return;
        }
        vazio.style.display = "none";
        tabela.style.display = "";

        const total = somar(perdas, "valor");
        const grupos = MOTIVOS_PERDA.map(motivo => {
            const doMotivo = perdas.filter(p => p.motivo === motivo);
            return {
                motivo,
                quantidade: somar(doMotivo, "quantidade"),
                valor: somar(doMotivo, "valor")
            };
        }).sort((a, b) => b.valor - a.valor);

        const maior = Math.max(...grupos.map(g => g.valor));

        grupos.forEach(grupo => {
            barras.appendChild(criarBarra(
                NOME_MOTIVO[grupo.motivo],
                formatarMoeda(grupo.valor),
                largura(grupo.valor, maior),
                CLASSE_MOTIVO[grupo.motivo]
            ));

            const linha = document.createElement("tr");
            const celulaMotivo = adicionarCelula(linha, NOME_MOTIVO[grupo.motivo]);
            const marcador = document.createElement("span");
            marcador.className = "marcador " + CLASSE_MOTIVO[grupo.motivo];
            celulaMotivo.prepend(marcador);
            adicionarCelula(linha, formatarQuantidade(grupo.quantidade));
            adicionarCelula(linha, formatarMoeda(grupo.valor));
            adicionarCelula(linha, formatarPercentual(grupo.valor, total));
            lista.appendChild(linha);
        });

        const linhaTotal = document.createElement("tr");
        adicionarCelula(linhaTotal, "Total", "th");
        adicionarCelula(linhaTotal, formatarQuantidade(somar(perdas, "quantidade")), "th");
        adicionarCelula(linhaTotal, formatarMoeda(total), "th");
        adicionarCelula(linhaTotal, "100%", "th");
        rodape.appendChild(linhaTotal);
    }

    function mostrarPorMes(perdas) {
        const barras = document.getElementById("barrasMes");
        const vazio = document.getElementById("vazioMes");
        barras.innerHTML = "";

        if (perdas.length === 0) {
            vazio.style.display = "block";
            return;
        }
        vazio.style.display = "none";

        const porMes = {};
        perdas.forEach(p => {
            const mes = p.data.slice(0, 7);
            if (!porMes[mes]) porMes[mes] = { total: 0, descarte_vencimento: 0, avaria: 0 };
            porMes[mes].total += p.valor;
            porMes[mes][p.motivo] += p.valor;
        });

        const meses = Object.keys(porMes).sort();
        const maior = Math.max(...meses.map(m => porMes[m].total));

        meses.forEach(mes => {
            const dados = porMes[mes];
            const item = criarBarra(nomeDoMes(mes), formatarMoeda(dados.total), largura(dados.total, maior), "");
            // Divide a barra do mês nas partes de cada motivo
            const barra = item.querySelector(".barra");
            barra.classList.add("barra-empilhada");
            MOTIVOS_PERDA.forEach(motivo => {
                if (dados[motivo] <= 0) return;
                const parte = document.createElement("div");
                parte.className = "barra-parte " + CLASSE_MOTIVO[motivo];
                parte.style.width = (dados[motivo] / dados.total * 100) + "%";
                parte.title = `${NOME_MOTIVO[motivo]}: ${formatarMoeda(dados[motivo])}`;
                barra.appendChild(parte);
            });
            barras.appendChild(item);
        });

        const legenda = document.createElement("div");
        legenda.className = "legenda";
        MOTIVOS_PERDA.forEach(motivo => {
            const itemLegenda = document.createElement("span");
            const marcador = document.createElement("span");
            marcador.className = "marcador " + CLASSE_MOTIVO[motivo];
            itemLegenda.appendChild(marcador);
            itemLegenda.appendChild(document.createTextNode(NOME_MOTIVO[motivo]));
            legenda.appendChild(itemLegenda);
        });
        barras.appendChild(legenda);
    }

    function mostrarRankingVencimento(perdas) {
        const lista = document.getElementById("listaVencimento");
        const tabela = document.getElementById("tabelaVencimento");
        const vazio = document.getElementById("vazioVencimento");
        lista.innerHTML = "";

        const porProduto = {};
        perdas.filter(p => p.motivo === "descarte_vencimento").forEach(p => {
            if (!porProduto[p.chaveProduto]) {
                porProduto[p.chaveProduto] = { nome: p.nomeProduto, categoria: p.categoria, quantidade: 0, valor: 0 };
            }
            porProduto[p.chaveProduto].quantidade += p.quantidade;
            porProduto[p.chaveProduto].valor += p.valor;
        });

        const ranking = Object.values(porProduto).sort((a, b) =>
            b.valor - a.valor || b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, "pt-BR")
        );

        if (ranking.length === 0) {
            vazio.style.display = "block";
            tabela.style.display = "none";
            return;
        }
        vazio.style.display = "none";
        tabela.style.display = "";

        const maior = ranking[0].valor;
        ranking.forEach((item, indice) => {
            const linha = document.createElement("tr");
            adicionarCelula(linha, String(indice + 1) + "º");
            adicionarCelula(linha, item.nome);
            adicionarCelula(linha, item.categoria);
            adicionarCelula(linha, formatarQuantidade(item.quantidade));
            adicionarCelula(linha, formatarMoeda(item.valor));

            const celulaBarra = document.createElement("td");
            celulaBarra.className = "coluna-barra";
            const trilho = document.createElement("div");
            trilho.className = "barra-trilho";
            const barra = document.createElement("div");
            barra.className = "barra barra-vencimento";
            barra.style.width = largura(item.valor, maior);
            trilho.appendChild(barra);
            celulaBarra.appendChild(trilho);
            linha.appendChild(celulaBarra);

            lista.appendChild(linha);
        });
    }

    function mostrarHistorico() {
        const lista = document.getElementById("listaHistorico");
        const rodape = document.getElementById("totalHistorico");
        const tabela = document.getElementById("tabelaHistorico");
        const vazio = document.getElementById("vazioHistorico");
        lista.innerHTML = "";
        rodape.innerHTML = "";

        const termo = campoPesquisa.value.trim().toLowerCase();
        const filtradas = perdasDoPeriodo.filter(p => {
            if (!termo) return true;
            return (p.nomeProduto + " " + p.numeroLote).toLowerCase().includes(termo);
        });

        if (filtradas.length === 0) {
            vazio.textContent = perdasDoPeriodo.length === 0
                ? "Nenhuma perda no período."
                : "Nenhuma perda encontrada para a pesquisa.";
            vazio.style.display = "block";
            tabela.style.display = "none";
            return;
        }
        vazio.style.display = "none";
        tabela.style.display = "";

        filtradas.forEach(p => {
            const linha = document.createElement("tr");
            adicionarCelula(linha, formatarData(p.data)).classList.add("sem-quebra");
            adicionarCelula(linha, p.nomeProduto);
            adicionarCelula(linha, p.numeroLote).classList.add("sem-quebra");

            const celulaMotivo = adicionarCelula(linha, "");
            celulaMotivo.textContent = "";
            const selo = document.createElement("span");
            selo.className = "selo " + CLASSE_MOTIVO[p.motivo];
            selo.textContent = NOME_MOTIVO[p.motivo];
            celulaMotivo.appendChild(selo);

            adicionarCelula(linha, formatarQuantidade(p.quantidade));
            adicionarCelula(linha, formatarMoeda(p.valor)).classList.add("sem-quebra");
            adicionarCelula(linha, p.movimentacao.responsavel);
            adicionarCelula(linha, p.movimentacao.observacao);
            lista.appendChild(linha);
        });

        const linhaTotal = document.createElement("tr");
        const celulaRotulo = adicionarCelula(linhaTotal,
            filtradas.length === 1 ? "Total (1 registro)" : `Total (${filtradas.length} registros)`, "th");
        celulaRotulo.colSpan = 4;
        adicionarCelula(linhaTotal, formatarQuantidade(somar(filtradas, "quantidade")), "th");
        adicionarCelula(linhaTotal, formatarMoeda(somar(filtradas, "valor")), "th").classList.add("sem-quebra");
        const celulaVazia = adicionarCelula(linhaTotal, "", "th");
        celulaVazia.textContent = "";
        celulaVazia.colSpan = 2;
        rodape.appendChild(linhaTotal);
    }

    // Vendas perdidas: sempre o mês atual
    function montarVendasPerdidas() {
        const mesAtual = hojeISO().slice(0, 7);
        document.getElementById("tituloVendas").textContent = "Vendas perdidas de " + nomeDoMes(mesAtual);

        const doMes = vendasPerdidas.filter(v => String(v.data || "").slice(0, 7) === mesAtual);
        const total = doMes.reduce((soma, v) => soma + (Number(v.valorEstimado) || 0), 0);
        const pendentes = doMes.filter(v => v.status === "pendente").length;

        document.getElementById("cardVendasValor").textContent = formatarMoeda(total);
        document.getElementById("cardVendasRegistros").textContent = formatarQuantidade(doMes.length);
        document.getElementById("cardVendasPendentes").textContent = formatarQuantidade(pendentes);

        // Agrupa por produtoId quando houver; senão pelo nome digitado
        const grupos = {};
        doMes.forEach(v => {
            const chave = v.produtoId
                ? "id:" + v.produtoId
                : "nome:" + String(v.nomeProduto || "").trim().toLowerCase();
            if (!grupos[chave]) {
                const produto = v.produtoId ? buscarPorId(produtos, v.produtoId) : null;
                grupos[chave] = {
                    nome: produto ? produto.nome : (String(v.nomeProduto || "").trim() || "-"),
                    quantidade: 0,
                    valor: 0,
                    registros: 0
                };
            }
            grupos[chave].quantidade += Number(v.quantidade) || 0;
            grupos[chave].valor += Number(v.valorEstimado) || 0;
            grupos[chave].registros += 1;
        });

        const top3 = Object.values(grupos)
            .sort((a, b) => b.quantidade - a.quantidade || b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"))
            .slice(0, 3);

        const lista = document.getElementById("listaVendas");
        const tabela = document.getElementById("tabelaVendas");
        const vazio = document.getElementById("vazioVendas");
        lista.innerHTML = "";

        if (top3.length === 0) {
            vazio.style.display = "block";
            tabela.style.display = "none";
            return;
        }
        vazio.style.display = "none";
        tabela.style.display = "";

        top3.forEach((item, indice) => {
            const linha = document.createElement("tr");
            adicionarCelula(linha, String(indice + 1) + "º");
            adicionarCelula(linha, item.nome);
            adicionarCelula(linha, formatarQuantidade(item.quantidade));
            adicionarCelula(linha, formatarMoeda(item.valor));
            adicionarCelula(linha, formatarQuantidade(item.registros));
            lista.appendChild(linha);
        });
    }

    botoesAtalho.forEach(botao => {
        botao.addEventListener("click", () => aplicarAtalho(botao.dataset.atalho));
    });

    [dataInicial, dataFinal].forEach(campo => {
        campo.addEventListener("change", () => {
            marcarAtalho("");
            montarPerdas();
        });
    });

    campoPesquisa.addEventListener("input", mostrarHistorico);

    btnAtualizar.addEventListener("click", carregarDados);
    btnImprimir.addEventListener("click", () => window.print());

    // Período padrão: últimos 90 dias
    const hoje = hojeISO();
    dataInicial.value = somarDias(hoje, -89);
    dataFinal.value = hoje;
    marcarAtalho(ATALHO_PADRAO);

    carregarDados();
});
