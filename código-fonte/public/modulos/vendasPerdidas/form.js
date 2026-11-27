// Formulário de venda perdida: cadastro e edição (form.html?id=...)
document.addEventListener("DOMContentLoaded", function () {
	const idVenda = new URLSearchParams(window.location.search).get("id");
	const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;
	const MOTIVO_CATALOGO = "Produto indisponível";
	const MOTIVO_INSUFICIENTE = "Quantidade insuficiente";
	const MOTIVO_FORA = "Produto fora do catálogo";

	const form = document.getElementById("form-venda");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemAviso = document.getElementById("mensagem-aviso");
	const btnSalvar = document.getElementById("btn-salvar");
	const radioCatalogo = document.getElementById("origem-catalogo");
	const radioItem = document.getElementById("origem-item");
	const blocoCatalogo = document.getElementById("bloco-catalogo");
	const blocoItem = document.getElementById("bloco-item");
	const selectProduto = document.getElementById("produto");
	const infoEstoque = document.getElementById("info-estoque");
	const campoPrecoCatalogo = document.getElementById("precoCatalogo");
	const campoNomeItem = document.getElementById("nomeItem");
	const campoPrecoItem = document.getElementById("precoItem");
	const sugestaoCatalogo = document.getElementById("sugestao-catalogo");
	const textoSugestao = document.getElementById("texto-sugestao");
	const btnUsarCatalogo = document.getElementById("btn-usar-catalogo");
	const campoQuantidade = document.getElementById("quantidade");
	const campoValorEstimado = document.getElementById("valorEstimado");
	const selectMotivo = document.getElementById("motivo");
	const campoData = document.getElementById("data");

	let produtos = [];
	let lotes = [];
	let movimentacoes = [];
	let vendaOriginal = null;
	let motivoEscolhido = false; // usuário já escolheu o motivo
	let produtoSugerido = null; // produto do catálogo com o mesmo nome digitado

	function mostrarErro(texto) {
		mensagemErro.textContent = texto;
		mensagemErro.style.display = "block";
		mensagemErro.scrollIntoView({ behavior: "smooth", block: "center" });
	}

	function esconderErro() {
		mensagemErro.textContent = "";
		mensagemErro.style.display = "none";
	}

	function mostrarAviso(texto) {
		mensagemAviso.textContent = texto;
		mensagemAviso.style.display = texto ? "block" : "none";
	}

	function criarOpcao(valor, texto) {
		const opcao = document.createElement("option");
		opcao.value = valor;
		opcao.textContent = texto;
		return opcao;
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

	function arredondar2(valor) {
		return Math.round((valor + Number.EPSILON) * 100) / 100;
	}

	function numeroDoCampo(campo) {
		const texto = String(campo.value).trim().replace(",", ".");
		if (texto === "") return null;
		const numero = Number(texto);
		return Number.isFinite(numero) ? numero : null;
	}

	// Tira acentos e espaços repetidos para comparar nomes
	function normalizar(texto) {
		return String(texto || "")
			.normalize("NFD")
			.replace(/[̀-ͯ]/g, "")
			.toLowerCase()
			.replace(/\s+/g, " ")
			.trim();
	}

	function modoCatalogo() {
		return radioCatalogo.checked;
	}

	function preencherProdutos() {
		selectProduto.innerHTML = "";
		selectProduto.appendChild(criarOpcao("", "Selecione um produto"));
		produtos
			.slice()
			.sort((a, b) => String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR"))
			.forEach(produto => {
				selectProduto.appendChild(criarOpcao(String(produto.id), produto.nome || "-"));
			});
	}

	function produtoEscolhido() {
		return buscarPorId(produtos, selectProduto.value);
	}

	function precoDoProduto(produto) {
		const preco = produto ? Number(produto.precoVenda) : NaN;
		return Number.isFinite(preco) && preco > 0 ? arredondar2(preco) : null;
	}

	function estoqueAtual(produto) {
		return produto ? estoqueDoProduto(produto.id, lotes, movimentacoes) : 0;
	}

	function atualizarProduto() {
		const produto = produtoEscolhido();
		const preco = precoDoProduto(produto);

		campoPrecoCatalogo.value = preco !== null ? formatarMoeda(preco) : (produto ? "Produto sem preço de venda" : "");

		infoEstoque.textContent = "";
		if (produto) {
			const estoque = estoqueAtual(produto);
			const unidade = produto.unidadeMedida ? " " + produto.unidadeMedida : "";
			const destaque = document.createElement("span");
			destaque.className = estoque > 0 ? "estoque-ok" : "estoque-falta";
			destaque.textContent = estoque > 0 ? `${estoque}${unidade}` : `0${unidade} (em falta)`;
			infoEstoque.appendChild(document.createTextNode("Estoque atual: "));
			infoEstoque.appendChild(destaque);
		}

		sugerirMotivo();
		recalcular();
	}

	function conferirNomeNoCatalogo() {
		const nome = normalizar(campoNomeItem.value);
		produtoSugerido = !modoCatalogo() && nome
			? produtos.find(produto => normalizar(produto.nome) === nome) || null
			: null;

		if (produtoSugerido) {
			textoSugestao.textContent = `"${produtoSugerido.nome}" já está no catálogo. ` +
				"Prefira escolher o produto do catálogo: o preço vem do cadastro e o ranking agrupa certo.";
			sugestaoCatalogo.hidden = false;
		} else {
			textoSugestao.textContent = "";
			sugestaoCatalogo.hidden = true;
		}
	}

	function aplicarModo() {
		const catalogo = modoCatalogo();
		blocoCatalogo.hidden = !catalogo;
		blocoItem.hidden = catalogo;
		conferirNomeNoCatalogo();
		sugerirMotivo();
		recalcular();
	}

	// O motivo acompanha a situação até o usuário escolher um
	function sugerirMotivo() {
		if (motivoEscolhido) return;
		if (!modoCatalogo()) {
			selectMotivo.value = MOTIVO_FORA;
			return;
		}
		const produto = produtoEscolhido();
		selectMotivo.value = produto && estoqueAtual(produto) > 0 ? MOTIVO_INSUFICIENTE : MOTIVO_CATALOGO;
	}

	function precoUnitario() {
		if (modoCatalogo()) return precoDoProduto(produtoEscolhido());
		const preco = numeroDoCampo(campoPrecoItem);
		return preco !== null && preco > 0 ? arredondar2(preco) : null;
	}

	function quantidadeDigitada() {
		return numeroDoCampo(campoQuantidade);
	}

	function recalcular() {
		const quantidade = quantidadeDigitada();
		const preco = precoUnitario();
		if (quantidade !== null && Number.isInteger(quantidade) && quantidade > 0 && preco !== null) {
			campoValorEstimado.value = formatarMoeda(arredondar2(quantidade * preco));
		} else {
			campoValorEstimado.value = "";
		}
	}

	function preencherEdicao() {
		const quantidade = Number(vendaOriginal.quantidade);
		const valor = Number(vendaOriginal.valorEstimado);
		const precoGravado = Number.isFinite(quantidade) && quantidade > 0 && Number.isFinite(valor)
			? arredondar2(valor / quantidade)
			: null;
		const produto = vendaOriginal.produtoId !== undefined && vendaOriginal.produtoId !== null && vendaOriginal.produtoId !== ""
			? buscarPorId(produtos, vendaOriginal.produtoId)
			: null;

		if (produto) {
			radioCatalogo.checked = true;
			selectProduto.value = String(produto.id);
		} else {
			radioItem.checked = true;
			campoNomeItem.value = vendaOriginal.nomeProduto || "";
			campoPrecoItem.value = precoGravado !== null ? precoGravado.toFixed(2) : "";
		}

		campoQuantidade.value = Number.isFinite(quantidade) ? String(quantidade) : "";
		campoData.value = vendaOriginal.data || "";

		// Mantém um motivo gravado que não esteja na lista
		const motivo = String(vendaOriginal.motivo || "");
		if (motivo && !Array.from(selectMotivo.options).some(opcao => opcao.value === motivo)) {
			selectMotivo.appendChild(criarOpcao(motivo, motivo));
		}
		if (motivo) {
			selectMotivo.value = motivo;
			motivoEscolhido = true;
		}

		aplicarModo();
		atualizarProduto();

		// Avisa se o preço de venda mudou desde o registro
		const precoAtual = produto ? precoDoProduto(produto) : null;
		if (produto && precoAtual !== null && precoGravado !== null && Math.abs(precoAtual - precoGravado) > 0.005) {
			mostrarAviso(`O preço de venda do produto mudou de ${formatarMoeda(precoGravado)} para ` +
				`${formatarMoeda(precoAtual)}. O valor estimado foi recalculado; confira e clique em Salvar.`);
		}
	}

	function carregarTela() {
		btnSalvar.disabled = true;
		tituloTela.textContent = idVenda ? "Editar Venda Perdida" : "Registrar Venda Perdida";
		campoData.max = hojeISO();

		const buscas = [buscar("produtos"), buscar("lotes"), buscar("movimentacoes")];
		if (idVenda) {
			buscas.push(fetch(`${API_BASE}/vendasPerdidas/${encodeURIComponent(idVenda)}`).then(resposta => {
				if (resposta.status === 404) return null;
				if (!resposta.ok) throw new Error("Erro ao carregar a venda perdida: " + resposta.status);
				return resposta.json();
			}));
		}

		Promise.all(buscas)
			.then(([listaProdutos, listaLotes, listaMovimentacoes, venda]) => {
				produtos = listaProdutos || [];
				lotes = listaLotes || [];
				movimentacoes = listaMovimentacoes || [];

				preencherProdutos();

				if (!idVenda) {
					campoData.value = hojeISO();
					aplicarModo();
					atualizarProduto();
					btnSalvar.disabled = false;
					return;
				}

				if (!venda) {
					mostrarErro("A venda perdida solicitada não existe. Volte para a listagem e escolha outra.");
					return;
				}
				vendaOriginal = venda;
				// Na edição, a data gravada pode ser mantida mesmo se for futura
				if (venda.data && venda.data > campoData.max) campoData.max = venda.data;
				preencherEdicao();
				btnSalvar.disabled = false;
			})
			.catch(erro => {
				console.error("Erro ao carregar o formulário de venda perdida:", erro);
				mostrarErro("Não foi possível carregar os dados. Verifique se o JSON Server está rodando e recarregue a página.");
			});
	}

	// Item fora do catálogo vai sem produtoId: vazio, o JSON Server apagaria o registro num DELETE
	function montarDados() {
		const dados = {};

		if (modoCatalogo()) {
			const produto = produtoEscolhido();
			if (!produto) return { erro: "Selecione o produto do catálogo." };
			if (precoDoProduto(produto) === null) {
				return { erro: "O produto escolhido não tem preço de venda válido. Corrija o preço no cadastro do produto." };
			}
			dados.produtoId = String(produto.id);
			dados.nomeProduto = produto.nome;
		} else {
			const nome = campoNomeItem.value.trim().replace(/\s+/g, " ");
			if (!nome) return { erro: "Informe o nome do item procurado pelo cliente." };
			if (precoUnitario() === null) return { erro: "Informe o preço unitário do item (maior que zero)." };
			dados.nomeProduto = nome;
		}

		const quantidade = quantidadeDigitada();
		if (quantidade === null || !Number.isInteger(quantidade) || quantidade <= 0) {
			return { erro: "Informe a quantidade procurada (número inteiro maior que zero)." };
		}

		const data = campoData.value;
		if (!REGEX_DATA.test(data)) return { erro: "Informe a data." };
		const manteveData = vendaOriginal && vendaOriginal.data === data;
		if (!manteveData && data > hojeISO()) return { erro: `A data não pode ser futura (hoje é ${formatarData(hojeISO())}).` };

		const motivo = selectMotivo.value;
		if (!motivo) return { erro: "Selecione o motivo." };

		dados.quantidade = quantidade;
		dados.valorEstimado = arredondar2(quantidade * precoUnitario());
		dados.data = data;
		dados.motivo = motivo;
		dados.status = vendaOriginal && vendaOriginal.status === "pedido_efetuado" ? "pedido_efetuado" : "pendente";
		return { dados: dados };
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		esconderErro();

		const resultado = montarDados();
		if (resultado.erro) {
			mostrarErro(resultado.erro);
			return;
		}
		const dados = resultado.dados;

		btnSalvar.disabled = true;

		// Confere se o produto ainda existe antes de gravar
		const conferirProduto = dados.produtoId
			? buscar("produtos").then(lista => {
				produtos = lista || [];
				return buscarPorId(produtos, dados.produtoId) !== null;
			})
			: Promise.resolve(true);

		conferirProduto
			.then(existe => {
				if (!existe) {
					mostrarErro("O produto escolhido não existe mais. Recarregue a página e escolha outro.");
					btnSalvar.disabled = false;
					return;
				}

				// O PUT substitui o registro inteiro
				const metodo = idVenda ? "PUT" : "POST";
				const url = idVenda
					? `${API_BASE}/vendasPerdidas/${encodeURIComponent(idVenda)}`
					: `${API_BASE}/vendasPerdidas`;
				const corpo = idVenda ? Object.assign({ id: String(vendaOriginal.id) }, dados) : dados;

				return fetch(url, {
					method: metodo,
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(corpo)
				}).then(resposta => {
					if (!resposta.ok) throw new Error("Erro na API: " + resposta.status);
					window.location.href = "index.html?sucesso=" + (idVenda ? "alterada" : "cadastrada");
				});
			})
			.catch(erro => {
				console.error("Erro ao salvar venda perdida:", erro);
				mostrarErro("Não foi possível salvar a venda perdida. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});

	radioCatalogo.addEventListener("change", aplicarModo);
	radioItem.addEventListener("change", aplicarModo);

	selectProduto.addEventListener("change", () => {
		mostrarAviso("");
		atualizarProduto();
	});

	campoNomeItem.addEventListener("input", conferirNomeNoCatalogo);
	campoPrecoItem.addEventListener("input", recalcular);
	campoQuantidade.addEventListener("input", recalcular);

	selectMotivo.addEventListener("change", () => {
		motivoEscolhido = true;
	});

	btnUsarCatalogo.addEventListener("click", () => {
		if (!produtoSugerido) return;
		const produto = produtoSugerido;
		radioCatalogo.checked = true;
		selectProduto.value = String(produto.id);
		aplicarModo();
		atualizarProduto();
		selectProduto.focus();
	});

	document.getElementById("btn-cancelar").addEventListener("click", () => {
		window.location.href = "index.html";
	});

	carregarTela();
});
