// Painel Farol da página inicial. Só lê a API, não grava nada.
document.addEventListener("DOMContentLoaded", function () {
	const saudacao = document.getElementById("mensagem-saudacao");
	const mensagemCarregando = document.getElementById("mensagem-carregando");
	const mensagemErro = document.getElementById("mensagem-erro");
	const conteudoPainel = document.getElementById("conteudo-painel");
	const listaPainel = document.getElementById("lista-painel");
	const mensagemVazia = document.getElementById("mensagem-vazia");
	const filtroAtual = document.getElementById("filtro-atual");
	const btnMostrarTodos = document.getElementById("btnMostrarTodos");
	const btnAtualizar = document.getElementById("btnAtualizar");
	const cardsFarol = document.querySelectorAll(".farol-card");

	const ROTULOS_COR = {
		vermelho: "Produtos críticos",
		amarelo: "Atenção",
		verde: "Tudo certo"
	};
	const ROTULOS_LINHA = {
		vermelho: "Crítico",
		amarelo: "Atenção",
		verde: "Tudo certo"
	};
	const ORDEM_COR = { vermelho: 0, amarelo: 1, verde: 2 };

	let itensPainel = [];
	let filtroCor = "";

	// Sem sessão o login.js já redireciona para o login
	if (typeof usuarioCorrente === "undefined" || !usuarioCorrente || !sessionStorage.getItem("usuarioCorrente")) {
		return;
	}

	if (usuarioCorrente.nome) {
		const primeiroNome = String(usuarioCorrente.nome).trim().split(" ")[0];
		saudacao.textContent = "Olá, " + primeiroNome + "!";
	}

	cardsFarol.forEach(function (card) {
		card.addEventListener("click", function () {
			const cor = card.getAttribute("data-cor");
			filtroCor = (filtroCor === cor) ? "" : cor;
			mostrarTabela();
		});
	});

	btnMostrarTodos.addEventListener("click", function () {
		filtroCor = "";
		mostrarTabela();
	});

	btnAtualizar.addEventListener("click", carregarPainel);

	function buscarJson(caminho) {
		return fetch(API_BASE + caminho).then(function (resposta) {
			if (!resposta.ok) throw new Error("Erro ao consultar " + caminho + ": " + resposta.status);
			return resposta.json();
		});
	}

	function mesmoId(a, b) {
		return String(a) === String(b);
	}

	function plural(numero, singular, pluralTexto) {
		return numero + " " + (numero === 1 ? singular : pluralTexto);
	}

	function textoVencimento(dias) {
		if (dias < 0) return "vencido há " + plural(-dias, "dia", "dias");
		if (dias === 0) return "vence hoje";
		return "vence em " + plural(dias, "dia", "dias");
	}

	function textoDias(dias) {
		if (dias < 0) return "venceu há " + plural(-dias, "dia", "dias");
		if (dias === 0) return "vence hoje";
		return plural(dias, "dia", "dias");
	}

	// Vermelho: sem estoque ou lote com saldo vencido ou vencendo em até 7 dias. Amarelo: até 30 dias ou estoque no mínimo.
	function classificarProduto(produto, lotes, movimentacoes) {
		const estoque = estoqueDoProduto(produto.id, lotes, movimentacoes);
		const minimo = Number(produto.estoqueMinimo) || 0;

		let loteCritico = null;
		let dias = null;
		lotes.forEach(function (lote) {
			if (!mesmoId(lote.produtoId, produto.id) || !lote.dataValidade) return;
			if (saldoDoLote(lote, movimentacoes) <= 0) return;
			const status = statusValidade(lote.dataValidade);
			if (dias === null || status.dias < dias) {
				dias = status.dias;
				loteCritico = lote;
			}
		});

		const estoqueZerado = estoque <= 0;
		const validadeVermelha = dias !== null && dias <= 7;
		const validadeAmarela = dias !== null && dias > 7 && dias <= 30;
		const estoqueBaixo = !estoqueZerado && estoque <= minimo;

		let cor = "verde";
		if (estoqueZerado || validadeVermelha) cor = "vermelho";
		else if (validadeAmarela || estoqueBaixo) cor = "amarelo";

		const motivos = [];
		if (estoqueZerado) motivos.push("Estoque zerado");
		if (validadeVermelha || validadeAmarela) {
			motivos.push("Lote " + loteCritico.numeroLote + " " + textoVencimento(dias));
		}
		if (estoqueBaixo) {
			motivos.push(estoque < minimo ? "Estoque abaixo do mínimo" : "Estoque no mínimo");
		}
		if (motivos.length === 0) motivos.push("Validade e estoque em dia");

		return {
			produto: produto,
			estoque: estoque,
			minimo: minimo,
			loteCritico: loteCritico,
			dias: dias,
			cor: cor,
			motivo: motivos.map(function (texto, indice) {
				return indice === 0 ? texto : texto.charAt(0).toLowerCase() + texto.slice(1);
			}).join("; ")
		};
	}

	// Ordem: cor, validade mais próxima, folga de estoque e nome
	function ordenar(itens) {
		return itens.sort(function (a, b) {
			const cor = ORDEM_COR[a.cor] - ORDEM_COR[b.cor];
			if (cor !== 0) return cor;
			const diasA = a.dias === null ? Infinity : a.dias;
			const diasB = b.dias === null ? Infinity : b.dias;
			if (diasA !== diasB) return diasA < diasB ? -1 : 1;
			const folgaA = a.estoque - a.minimo;
			const folgaB = b.estoque - b.minimo;
			if (folgaA !== folgaB) return folgaA - folgaB;
			return String(a.produto.nome || "").localeCompare(String(b.produto.nome || ""), "pt-BR");
		});
	}

	function calcularResumo(produtos, lotes, movimentacoes, promocoes, itens) {
		const precoPorProduto = {};
		produtos.forEach(function (p) { precoPorProduto[String(p.id)] = Number(p.precoVenda) || 0; });

		let valorEstoque = 0;
		let valorRisco = 0;
		let valorVencido = 0;
		lotes.forEach(function (lote) {
			const saldo = saldoDoLote(lote, movimentacoes);
			if (saldo <= 0) return;
			const preco = precoPorProduto[String(lote.produtoId)] || 0;
			const valor = saldo * preco;
			valorEstoque += valor;
			if (!lote.dataValidade) return;
			const dias = statusValidade(lote.dataValidade).dias;
			if (dias < 0) valorVencido += valor;
			else if (dias <= 30) valorRisco += valor;
		});

		const promocoesAtivas = promocoes.filter(function (promocao) {
			const lote = lotes.find(function (l) { return mesmoId(l.id, promocao.loteId); });
			if (!lote) return false;
			return statusPromocao(promocao, saldoDoLote(lote, movimentacoes), lote.dataValidade) === "Ativa";
		}).length;

		return {
			totalProdutos: produtos.length,
			semEstoque: itens.filter(function (i) { return i.estoque <= 0; }).length,
			estoqueMinimo: itens.filter(function (i) { return i.estoque > 0 && i.estoque <= i.minimo; }).length,
			valorEstoque: valorEstoque,
			valorRisco: valorRisco,
			valorVencido: valorVencido,
			promocoesAtivas: promocoesAtivas
		};
	}

	function textoProdutos(numero) {
		return numero === 0 ? "Nenhum produto" : plural(numero, "produto", "produtos");
	}

	function mostrarResumo(resumo) {
		document.getElementById("card-total-produtos").textContent = textoProdutos(resumo.totalProdutos);
		document.getElementById("card-sem-estoque").textContent = textoProdutos(resumo.semEstoque);
		document.getElementById("card-estoque-minimo").textContent = textoProdutos(resumo.estoqueMinimo);
		document.getElementById("card-valor-estoque").textContent = formatarMoeda(resumo.valorEstoque);
		document.getElementById("card-valor-risco").textContent = formatarMoeda(resumo.valorRisco);
		document.getElementById("card-valor-vencido").textContent = formatarMoeda(resumo.valorVencido);
		document.getElementById("card-promocoes").textContent = resumo.promocoesAtivas === 0
			? "Nenhuma promoção"
			: plural(resumo.promocoesAtivas, "promoção", "promoções");
	}

	function mostrarContadores() {
		["vermelho", "amarelo", "verde"].forEach(function (cor) {
			const total = itensPainel.filter(function (i) { return i.cor === cor; }).length;
			document.getElementById("contador-" + cor).textContent = String(total);
		});
	}

	function criarCelula(texto, classe) {
		const celula = document.createElement("td");
		celula.textContent = (texto === undefined || texto === null || texto === "") ? "-" : texto;
		if (classe) celula.className = classe;
		return celula;
	}

	function criarCelulaFarol(cor) {
		const celula = document.createElement("td");
		celula.className = "painel-sem-quebra painel-coluna-farol";
		const bolinha = document.createElement("span");
		bolinha.className = "painel-bolinha painel-bolinha-" + cor;
		bolinha.setAttribute("aria-hidden", "true");
		celula.appendChild(bolinha);
		celula.appendChild(document.createTextNode(ROTULOS_LINHA[cor]));
		return celula;
	}

	function criarCelulaProduto(produto) {
		const celula = document.createElement("td");
		celula.className = "painel-coluna-produto";
		const link = document.createElement("a");
		link.href = "modulos/produtos/form.html?id=" + encodeURIComponent(produto.id);
		link.textContent = produto.nome || "-";
		celula.appendChild(link);
		return celula;
	}

	function atualizarFiltroVisual(quantidade) {
		cardsFarol.forEach(function (card) {
			const ativo = card.getAttribute("data-cor") === filtroCor;
			card.classList.toggle("farol-ativo", ativo);
			card.setAttribute("aria-pressed", ativo ? "true" : "false");
		});
		btnMostrarTodos.disabled = filtroCor === "";
		filtroAtual.textContent = filtroCor === ""
			? "Mostrando todos os produtos (" + quantidade + ")"
			: "Mostrando: " + ROTULOS_COR[filtroCor] + " (" + quantidade + ")";
	}

	function mostrarTabela() {
		const itens = itensPainel.filter(function (i) { return filtroCor === "" || i.cor === filtroCor; });
		atualizarFiltroVisual(itens.length);

		listaPainel.innerHTML = "";
		mensagemVazia.style.display = itens.length === 0 ? "block" : "none";

		itens.forEach(function (item) {
			const linha = document.createElement("tr");
			linha.className = "painel-linha-" + item.cor;
			const unidade = item.produto.unidadeMedida ? " " + item.produto.unidadeMedida : "";
			const lote = item.loteCritico;

			linha.appendChild(criarCelulaFarol(item.cor));
			linha.appendChild(criarCelulaProduto(item.produto));
			linha.appendChild(criarCelula(item.produto.categoria));
			linha.appendChild(criarCelula(item.estoque + unidade, "painel-sem-quebra painel-coluna-estoque"));
			linha.appendChild(criarCelula(item.minimo + unidade, "painel-sem-quebra"));
			linha.appendChild(criarCelula(lote ? lote.numeroLote : "", "painel-sem-quebra"));
			linha.appendChild(criarCelula(lote ? formatarData(lote.dataValidade) : "", "painel-sem-quebra"));
			linha.appendChild(criarCelula(item.dias === null ? "" : textoDias(item.dias), "painel-sem-quebra"));
			linha.appendChild(criarCelula(item.motivo, "painel-coluna-motivo"));

			listaPainel.appendChild(linha);
		});
	}

	function carregarPainel() {
		mensagemErro.style.display = "none";
		mensagemErro.textContent = "";
		mensagemCarregando.style.display = "block";

		Promise.all([
			buscarJson("/produtos"),
			buscarJson("/lotes"),
			buscarJson("/movimentacoes"),
			buscarJson("/promocoes")
		]).then(function (dados) {
			const produtos = dados[0] || [];
			const lotes = dados[1] || [];
			const movimentacoes = dados[2] || [];
			const promocoes = dados[3] || [];

			itensPainel = ordenar(produtos.map(function (produto) {
				return classificarProduto(produto, lotes, movimentacoes);
			}));

			mostrarContadores();
			mostrarResumo(calcularResumo(produtos, lotes, movimentacoes, promocoes, itensPainel));
			mostrarTabela();

			mensagemCarregando.style.display = "none";
			conteudoPainel.style.display = "block";
		}).catch(function (erro) {
			console.error("Erro ao carregar o painel:", erro);
			itensPainel = [];
			listaPainel.innerHTML = "";
			mensagemCarregando.style.display = "none";
			conteudoPainel.style.display = "none";
			mensagemErro.textContent = "Não foi possível carregar o painel. Verifique se o JSON Server está rodando e clique em Atualizar.";
			mensagemErro.style.display = "block";
		});
	}

	carregarPainel();
});
