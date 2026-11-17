// Formulário de promoção: cadastro e edição (form.html?id=...)
document.addEventListener("DOMContentLoaded", function () {
	const idPromocao = new URLSearchParams(window.location.search).get("id");
	const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;

	const form = document.getElementById("form-promocao");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemAviso = document.getElementById("mensagem-aviso");
	const btnSalvar = document.getElementById("btn-salvar");
	const selectProduto = document.getElementById("produto");
	const selectLote = document.getElementById("lote");
	const campoDescricao = document.getElementById("descricao");
	const campoPrecoOriginal = document.getElementById("precoOriginal");
	const campoDesconto = document.getElementById("desconto");
	const campoPrecoPromocional = document.getElementById("precoPromocional");
	const campoInicio = document.getElementById("dataInicio");
	const campoFim = document.getElementById("dataFim");
	const blocoCancelamento = document.getElementById("bloco-cancelamento");
	const campoCancelada = document.getElementById("cancelada");

	let produtos = [];
	let lotes = [];
	let movimentacoes = [];
	let promocoes = [];
	let promocaoOriginal = null;
	let precoOriginal = null;
	let ultimoCampo = "desconto"; // último campo digitado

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

	function textoDias(dias) {
		if (dias === null) return "sem validade";
		if (dias < 0) return "vencido";
		if (dias === 0) return "hoje";
		return dias === 1 ? "1 dia" : `${dias} dias`;
	}

	// Só lotes com saldo e na validade; na edição o lote atual aparece sempre
	function preencherLotes(loteMarcado) {
		const produtoId = selectProduto.value;
		selectLote.innerHTML = "";

		if (!produtoId) {
			selectLote.appendChild(criarOpcao("", "Selecione primeiro o produto"));
			selectLote.disabled = true;
			return;
		}

		const opcoes = lotes
			.filter(lote => String(lote.produtoId) === produtoId)
			.map(lote => ({
				lote: lote,
				saldo: saldoDoLote(lote, movimentacoes),
				dias: lote.dataValidade ? diasAte(lote.dataValidade) : null
			}))
			.filter(item => {
				if (loteMarcado && String(item.lote.id) === String(loteMarcado)) return true;
				return item.saldo > 0 && (item.dias === null || item.dias >= 0);
			})
			.sort((a, b) => String(a.lote.dataValidade || "9999").localeCompare(String(b.lote.dataValidade || "9999")));

		if (opcoes.length === 0) {
			selectLote.appendChild(criarOpcao("", "Nenhum lote deste produto com saldo e dentro da validade"));
			selectLote.disabled = true;
			return;
		}

		selectLote.appendChild(criarOpcao("", "Selecione um lote"));
		opcoes.forEach(item => {
			const texto = `${item.lote.numeroLote || item.lote.id} | vence ${formatarData(item.lote.dataValidade)} ` +
				`(${textoDias(item.dias)}) | saldo ${item.saldo}`;
			selectLote.appendChild(criarOpcao(String(item.lote.id), texto));
		});
		selectLote.disabled = false;

		const existe = opcoes.some(item => String(item.lote.id) === String(loteMarcado));
		selectLote.value = existe ? String(loteMarcado) : "";
	}

	function atualizarPrecoOriginal() {
		const produto = buscarPorId(produtos, selectProduto.value);
		const preco = produto ? Number(produto.precoVenda) : NaN;

		if (Number.isFinite(preco) && preco > 0) {
			precoOriginal = arredondar2(preco);
			campoPrecoOriginal.value = formatarMoeda(precoOriginal);
		} else {
			precoOriginal = null;
			campoPrecoOriginal.value = produto ? "Produto sem preço de venda" : "";
		}
		recalcular();
	}

	// Calcula o campo que não foi digitado por último
	function recalcular() {
		if (precoOriginal === null) return;

		if (ultimoCampo === "desconto") {
			const desconto = numeroDoCampo(campoDesconto);
			campoPrecoPromocional.value = desconto === null
				? ""
				: arredondar2(precoOriginal * (1 - desconto / 100)).toFixed(2);
		} else {
			const promocional = numeroDoCampo(campoPrecoPromocional);
			campoDesconto.value = promocional === null
				? ""
				: String(arredondar2((1 - promocional / precoOriginal) * 100));
		}
	}

	function carregarTela() {
		btnSalvar.disabled = true;
		tituloTela.textContent = idPromocao ? "Editar Promoção" : "Cadastrar Promoção";

		Promise.all([buscar("produtos"), buscar("lotes"), buscar("movimentacoes"), buscar("promocoes")])
			.then(([listaProdutos, listaLotes, listaMovimentacoes, listaPromocoes]) => {
				produtos = listaProdutos || [];
				lotes = listaLotes || [];
				movimentacoes = listaMovimentacoes || [];
				promocoes = listaPromocoes || [];

				preencherProdutos();

				if (!idPromocao) {
					preencherLotes("");
					campoInicio.value = hojeISO();
					btnSalvar.disabled = false;
					return;
				}

				promocaoOriginal = buscarPorId(promocoes, idPromocao);
				if (!promocaoOriginal) {
					mostrarErro("A promoção solicitada não existe. Volte para a listagem e escolha outra.");
					return;
				}

				const periodo = promocaoOriginal.periodo || {};
				selectProduto.value = String(promocaoOriginal.produtoId || "");
				preencherLotes(promocaoOriginal.loteId);
				campoDescricao.value = promocaoOriginal.descricao || "";
				campoInicio.value = periodo.inicio || "";
				campoFim.value = periodo.fim || "";
				campoCancelada.checked = promocaoOriginal.cancelada === true;
				blocoCancelamento.hidden = false;

				// Mantém o desconto e recalcula com o preço de venda atual
				campoDesconto.value = promocaoOriginal.desconto ?? "";
				ultimoCampo = "desconto";
				atualizarPrecoOriginal();

				const originalGravado = Number(promocaoOriginal.precoOriginal);
				if (precoOriginal !== null && Number.isFinite(originalGravado) &&
					Math.abs(originalGravado - precoOriginal) > 0.001) {
					mostrarAviso(`O preço de venda do produto mudou de ${formatarMoeda(originalGravado)} para ` +
						`${formatarMoeda(precoOriginal)}. O preço promocional foi recalculado com o mesmo desconto; ` +
						"confira e clique em Salvar.");
				}
				btnSalvar.disabled = false;
			})
			.catch(erro => {
				console.error("Erro ao carregar o formulário de promoção:", erro);
				mostrarErro("Não foi possível carregar os dados. Verifique se o JSON Server está rodando e recarregue a página.");
			});
	}

	function validarCampos(dados, lote) {
		if (!dados.produtoId) return "Selecione o produto.";
		if (!lote) return "Selecione o lote. Toda promoção precisa estar vinculada a um lote.";
		if (String(lote.produtoId) !== dados.produtoId) return "O lote escolhido não é do produto selecionado.";
		if (!dados.descricao) return "Informe a descrição da promoção.";
		if (dados.precoOriginal === null) {
			return "O produto escolhido não tem preço de venda válido. Corrija o preço no cadastro do produto.";
		}
		if (dados.desconto === null || dados.desconto <= 0 || dados.desconto >= 100) {
			return "Informe um desconto maior que 0% e menor que 100%.";
		}
		if (dados.precoPromocional === null || dados.precoPromocional <= 0 || dados.precoPromocional >= dados.precoOriginal) {
			return `O preço promocional deve ser maior que zero e menor que o preço original (${formatarMoeda(dados.precoOriginal)}).`;
		}
		if (!REGEX_DATA.test(dados.periodo.inicio)) return "Informe a data de início.";
		if (!REGEX_DATA.test(dados.periodo.fim)) return "Informe a data de término.";
		if (dados.periodo.fim < dados.periodo.inicio) return "A data de término não pode ser anterior à data de início.";
		return null;
	}

	function validarLoteEPeriodo(dados) {
		const lote = buscarPorId(lotes, dados.loteId);
		if (!lote) return "O lote escolhido não existe mais. Recarregue a página.";

		// Lote trocado precisa ter saldo e estar na validade
		const loteMudou = !promocaoOriginal || String(promocaoOriginal.loteId) !== dados.loteId;
		if (loteMudou) {
			if (saldoDoLote(lote, movimentacoes) <= 0) return `O lote ${lote.numeroLote || ""} está sem saldo.`;
			if (lote.dataValidade && diasAte(lote.dataValidade) < 0) return `O lote ${lote.numeroLote || ""} está vencido.`;
		}

		// Promoção cancelada não conflita com outra
		if (dados.cancelada) return null;

		const conflito = promocoes.find(outra =>
			String(outra.id) !== String(idPromocao) &&
			String(outra.loteId) === dados.loteId &&
			outra.cancelada !== true &&
			outra.periodo && outra.periodo.inicio && outra.periodo.fim &&
			outra.periodo.inicio <= dados.periodo.fim &&
			dados.periodo.inicio <= outra.periodo.fim
		);
		if (conflito) {
			return `Já existe uma promoção para o lote ${lote.numeroLote || ""} de ${formatarData(conflito.periodo.inicio)} ` +
				`a ${formatarData(conflito.periodo.fim)} ("${conflito.descricao || "sem descrição"}"). ` +
				"Escolha um período que não se sobreponha ou cancele aquela promoção.";
		}
		return null;
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		esconderErro();

		const lote = buscarPorId(lotes, selectLote.value);
		const desconto = numeroDoCampo(campoDesconto);
		let promocional = numeroDoCampo(campoPrecoPromocional);

		// Deixa o preço promocional coerente com o desconto (tolerância de 1 centavo)
		if (precoOriginal !== null && desconto !== null) {
			const esperado = arredondar2(precoOriginal * (1 - arredondar2(desconto) / 100));
			if (promocional === null || Math.abs(esperado - promocional) > 0.01) promocional = esperado;
		}

		const dados = {
			produtoId: selectProduto.value,
			loteId: lote ? String(lote.id) : "",
			descricao: campoDescricao.value.trim(),
			precoOriginal: precoOriginal,
			desconto: desconto === null ? null : arredondar2(desconto),
			precoPromocional: promocional === null ? null : arredondar2(promocional),
			periodo: {
				inicio: campoInicio.value,
				fim: campoFim.value
			},
			cancelada: idPromocao ? campoCancelada.checked : false
		};

		const erroCampos = validarCampos(dados, lote);
		if (erroCampos) {
			mostrarErro(erroCampos);
			return;
		}

		btnSalvar.disabled = true;

		// Busca de novo para validar com os dados atuais
		Promise.all([buscar("lotes"), buscar("movimentacoes"), buscar("promocoes")])
			.then(([listaLotes, listaMovimentacoes, listaPromocoes]) => {
				lotes = listaLotes || [];
				movimentacoes = listaMovimentacoes || [];
				promocoes = listaPromocoes || [];

				const erro = validarLoteEPeriodo(dados);
				if (erro) {
					mostrarErro(erro);
					btnSalvar.disabled = false;
					return;
				}

				// O PUT substitui o registro inteiro
				const metodo = idPromocao ? "PUT" : "POST";
				const url = idPromocao
					? `${API_BASE}/promocoes/${encodeURIComponent(idPromocao)}`
					: `${API_BASE}/promocoes`;
				const corpo = idPromocao ? Object.assign({ id: String(idPromocao) }, dados) : dados;

				return fetch(url, {
					method: metodo,
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(corpo)
				}).then(resposta => {
					if (!resposta.ok) throw new Error("Erro na API: " + resposta.status);
					window.location.href = "index.html?sucesso=" + (idPromocao ? "alterada" : "cadastrada");
				});
			})
			.catch(erro => {
				console.error("Erro ao salvar promoção:", erro);
				mostrarErro("Não foi possível salvar a promoção. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});

	selectProduto.addEventListener("change", () => {
		mostrarAviso("");
		// Voltando ao produto original, o lote original reaparece
		const voltouAoOriginal = promocaoOriginal && String(promocaoOriginal.produtoId) === selectProduto.value;
		preencherLotes(voltouAoOriginal ? promocaoOriginal.loteId : "");
		atualizarPrecoOriginal();
	});

	campoDesconto.addEventListener("input", () => {
		ultimoCampo = "desconto";
		recalcular();
	});

	campoPrecoPromocional.addEventListener("input", () => {
		ultimoCampo = "promocional";
		recalcular();
	});

	document.getElementById("btn-cancelar").addEventListener("click", () => {
		window.location.href = "index.html";
	});

	carregarTela();
});
