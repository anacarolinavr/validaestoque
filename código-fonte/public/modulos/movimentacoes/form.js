// O saldo do lote não é gravado, o estoque.js calcula pelas movimentações
document.addEventListener("DOMContentLoaded", function () {
	const parametros = new URLSearchParams(window.location.search);
	const idMovimentacao = parametros.get("id");

	const MOTIVOS_POR_TIPO = {
		entrada: [
			{ valor: "compra", texto: "Compra" }
		],
		saida: [
			{ valor: "venda", texto: "Venda" },
			{ valor: "descarte_vencimento", texto: "Descarte por vencimento" },
			{ valor: "avaria", texto: "Avaria" },
			{ valor: "consumo_interno", texto: "Consumo interno" }
		]
	};
	const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;

	const form = document.getElementById("form-movimentacao");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemAviso = document.getElementById("mensagem-aviso");
	const btnSalvar = form.querySelector("button[type='submit']");
	const selectProduto = document.getElementById("produto");
	const selectLote = document.getElementById("lote");
	const selectTipo = document.getElementById("tipo");
	const selectMotivo = document.getElementById("motivo");
	const campoQuantidade = document.getElementById("quantidade");
	const campoData = document.getElementById("data");
	const selectResponsavel = document.getElementById("responsavel");
	const campoObservacao = document.getElementById("observacao");
	const painelSaldo = document.getElementById("painel-saldo");
	const textoSaldoAtual = document.getElementById("saldo-atual");
	const textoSaldoApos = document.getElementById("saldo-apos");

	let produtos = [];
	let lotes = [];
	let movimentacoes = [];
	let usuarios = [];
	let movimentacaoOriginal = null;

	function mostrarErro(texto) {
		mensagemErro.textContent = texto;
		mensagemErro.style.display = "block";
		mensagemErro.scrollIntoView({ behavior: "smooth", block: "center" });
	}

	function esconderErro() {
		mensagemErro.textContent = "";
		mensagemErro.style.display = "none";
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

	function nomeUsuarioLogado() {
		try {
			const usuario = JSON.parse(sessionStorage.getItem("usuarioCorrente"));
			return usuario && usuario.nome ? usuario.nome : "";
		} catch (erro) {
			return "";
		}
	}

	function buscarLote(id) {
		return lotes.find(lote => String(lote.id) === String(id)) || null;
	}

	// Tira da conta a movimentação que está sendo editada
	function movimentacoesSemAtual(lista) {
		if (!idMovimentacao) return lista;
		return lista.filter(mov => String(mov.id) !== String(idMovimentacao));
	}

	function efeito(tipo, quantidade) {
		if (tipo === "entrada") return quantidade;
		if (tipo === "saida") return -quantidade;
		return 0;
	}

	// No mesmo dia, entradas vêm antes das saídas
	function movimentacoesDoLoteEmOrdem(lote, lista) {
		return lista
			.filter(mov => String(mov.loteId) === String(lote.id))
			.sort((a, b) => {
				const porData = String(a.data).localeCompare(String(b.data));
				if (porData !== 0) return porData;
				if (a.tipo !== b.tipo) return a.tipo === "entrada" ? -1 : 1;
				const idA = a.id === undefined ? "￿" : String(a.id);
				const idB = b.id === undefined ? "￿" : String(b.id);
				return idA.localeCompare(idB, undefined, { numeric: true });
			});
	}

	function primeiroSaldoNegativo(lote, lista) {
		let saldo = Number(lote.quantidade) || 0;
		const ordenadas = movimentacoesDoLoteEmOrdem(lote, lista);
		for (const mov of ordenadas) {
			saldo += efeito(mov.tipo, Number(mov.quantidade) || 0);
			if (saldo < 0) return { saldo: saldo, data: mov.data };
		}
		return null;
	}

	// Quanto pode sair nessa data sem deixar o saldo negativo depois
	function saldoDisponivelNaData(lote, lista, data) {
		let saldo = Number(lote.quantidade) || 0;
		let minimo = null;
		movimentacoesDoLoteEmOrdem(lote, lista).forEach(mov => {
			if (String(mov.data) > data && minimo === null) minimo = saldo;
			saldo += efeito(mov.tipo, Number(mov.quantidade) || 0);
			if (String(mov.data) > data) minimo = Math.min(minimo, saldo);
		});
		return minimo === null ? saldo : minimo;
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

	// PVPS: o lote que vence primeiro aparece primeiro
	function preencherLotes(loteMarcado) {
		const produtoId = selectProduto.value;
		selectLote.innerHTML = "";

		if (!produtoId) {
			selectLote.appendChild(criarOpcao("", "Selecione primeiro o produto"));
			selectLote.disabled = true;
			atualizarSaldo();
			return;
		}

		const lotesDoProduto = lotes
			.filter(lote => String(lote.produtoId) === produtoId)
			.sort((a, b) => String(a.dataValidade || "").localeCompare(String(b.dataValidade || "")));

		if (lotesDoProduto.length === 0) {
			selectLote.appendChild(criarOpcao("", "Este produto não tem lotes cadastrados"));
			selectLote.disabled = true;
			atualizarSaldo();
			return;
		}

		selectLote.appendChild(criarOpcao("", "Selecione um lote"));
		lotesDoProduto.forEach(lote => {
			const vencido = lote.dataValidade && statusValidade(lote.dataValidade).codigo === "vencido";
			const texto = `${lote.numeroLote || lote.id} | validade ${formatarData(lote.dataValidade)}` +
				`${vencido ? " (vencido)" : ""} | saldo ${saldoDoLote(lote, movimentacoes)}`;
			selectLote.appendChild(criarOpcao(String(lote.id), texto));
		});
		selectLote.disabled = false;

		const existe = lotesDoProduto.some(lote => String(lote.id) === String(loteMarcado));
		selectLote.value = existe ? String(loteMarcado) : "";
		atualizarSaldo();
	}

	// Entrada só tem Compra, que já vem marcada
	function preencherMotivos(motivoMarcado) {
		const opcoes = MOTIVOS_POR_TIPO[selectTipo.value];
		selectMotivo.innerHTML = "";

		if (!opcoes) {
			selectMotivo.appendChild(criarOpcao("", "Selecione primeiro o tipo"));
			selectMotivo.disabled = true;
			atualizarAviso();
			return;
		}

		if (opcoes.length > 1) selectMotivo.appendChild(criarOpcao("", "Selecione o motivo"));
		opcoes.forEach(opcao => selectMotivo.appendChild(criarOpcao(opcao.valor, opcao.texto)));
		selectMotivo.disabled = false;

		const existe = opcoes.some(opcao => opcao.valor === motivoMarcado);
		selectMotivo.value = existe ? motivoMarcado : opcoes.length === 1 ? opcoes[0].valor : "";
		atualizarAviso();
	}

	// O responsável é gravado pelo nome
	function preencherResponsaveis(nomeMarcado) {
		selectResponsavel.innerHTML = "";
		selectResponsavel.appendChild(criarOpcao("", "Selecione o responsável"));

		const nomes = [];
		usuarios.forEach(usuario => {
			if (usuario.nome && !nomes.includes(usuario.nome)) nomes.push(usuario.nome);
		});
		// Mantém um nome já gravado mesmo que o usuário não exista mais
		if (nomeMarcado && !nomes.includes(nomeMarcado)) nomes.push(nomeMarcado);

		nomes
			.sort((a, b) => a.localeCompare(b, "pt-BR"))
			.forEach(nome => selectResponsavel.appendChild(criarOpcao(nome, nome)));

		selectResponsavel.value = nomes.includes(nomeMarcado) ? nomeMarcado : "";
	}

	function quantidadeInformada() {
		const texto = campoQuantidade.value.trim();
		if (texto === "") return null;
		const numero = Number(texto);
		return Number.isInteger(numero) && numero > 0 ? numero : null;
	}

	function atualizarSaldo() {
		const lote = buscarLote(selectLote.value);
		if (!lote) {
			painelSaldo.hidden = true;
			atualizarAviso();
			return;
		}

		const saldoAtual = saldoDoLote(lote, movimentacoes);
		const saldoSemAtual = saldoDoLote(lote, movimentacoesSemAtual(movimentacoes));
		const quantidade = quantidadeInformada();

		textoSaldoAtual.textContent = saldoAtual;
		textoSaldoApos.classList.remove("text-danger");

		if (quantidade !== null && (selectTipo.value === "entrada" || selectTipo.value === "saida")) {
			const saldoApos = saldoSemAtual + efeito(selectTipo.value, quantidade);
			textoSaldoApos.textContent = saldoApos;
			if (saldoApos < 0) textoSaldoApos.classList.add("text-danger");
		} else {
			textoSaldoApos.textContent = "-";
		}

		painelSaldo.hidden = false;
		atualizarAviso();
	}

	// Só avisa, não bloqueia a venda de lote vencido
	function atualizarAviso() {
		const lote = buscarLote(selectLote.value);
		const dataReferencia = REGEX_DATA.test(campoData.value) ? campoData.value : hojeISO();

		if (selectMotivo.value === "venda" && lote && lote.dataValidade &&
			statusValidade(lote.dataValidade, dataReferencia).codigo === "vencido") {
			mensagemAviso.textContent = `Atenção: o lote ${lote.numeroLote || ""} venceu em ${formatarData(lote.dataValidade)}. ` +
				"Para produto vencido, use o motivo \"Descarte por vencimento\".";
			mensagemAviso.style.display = "block";
		} else {
			mensagemAviso.textContent = "";
			mensagemAviso.style.display = "none";
		}
	}

	function carregarTela() {
		btnSalvar.disabled = true;
		tituloTela.textContent = idMovimentacao ? "Editar Movimentação" : "Nova Movimentação";
		campoData.max = hojeISO();

		Promise.all([buscar("produtos"), buscar("lotes"), buscar("movimentacoes"), buscar("usuarios")])
			.then(([listaProdutos, listaLotes, listaMovimentacoes, listaUsuarios]) => {
				produtos = listaProdutos || [];
				lotes = listaLotes || [];
				movimentacoes = listaMovimentacoes || [];
				usuarios = listaUsuarios || [];

				preencherProdutos();

				if (!idMovimentacao) {
					campoData.value = hojeISO();
					preencherLotes("");
					preencherMotivos("");
					preencherResponsaveis(nomeUsuarioLogado());
					btnSalvar.disabled = false;
					return;
				}

				movimentacaoOriginal = movimentacoes.find(mov => String(mov.id) === String(idMovimentacao)) || null;
				if (!movimentacaoOriginal) {
					mostrarErro("A movimentação solicitada não existe. Volte para a listagem e escolha outra.");
					return;
				}

				const loteOriginal = buscarLote(movimentacaoOriginal.loteId);
				const produtoId = movimentacaoOriginal.produtoId || (loteOriginal ? loteOriginal.produtoId : "");
				selectProduto.value = String(produtoId || "");
				selectTipo.value = movimentacaoOriginal.tipo || "";
				campoQuantidade.value = movimentacaoOriginal.quantidade ?? "";
				campoData.value = movimentacaoOriginal.data || "";
				campoObservacao.value = movimentacaoOriginal.observacao || "";
				preencherMotivos(movimentacaoOriginal.motivo);
				preencherLotes(movimentacaoOriginal.loteId);
				preencherResponsaveis(movimentacaoOriginal.responsavel || "");
				btnSalvar.disabled = false;
			})
			.catch(erro => {
				console.error("Erro ao carregar o formulário de movimentação:", erro);
				mostrarErro("Não foi possível carregar os dados. Verifique se o JSON Server está rodando e recarregue a página.");
			});
	}

	function validarCampos(dados, lote) {
		if (!dados.produtoId || !selectProduto.value) return "Selecione o produto.";
		if (!lote) return "Selecione o lote.";
		if (String(lote.produtoId) !== selectProduto.value) return "O lote escolhido não é do produto selecionado.";
		if (!MOTIVOS_POR_TIPO[dados.tipo]) return "Selecione o tipo (entrada ou saída).";
		const motivoValido = MOTIVOS_POR_TIPO[dados.tipo].some(opcao => opcao.valor === dados.motivo);
		if (!motivoValido) return "Selecione um motivo válido para o tipo escolhido.";
		if (dados.quantidade === null) return "Informe uma quantidade inteira maior que zero.";
		if (!REGEX_DATA.test(dados.data)) return "Informe a data da movimentação.";

		// Na edição pode manter a data gravada, mas data nova não pode ser futura
		const manteveData = movimentacaoOriginal && movimentacaoOriginal.data === dados.data;
		if (!manteveData && dados.data > hojeISO()) return "A data não pode ser futura.";
		if (lote.dataEntrada && dados.data < lote.dataEntrada) {
			return `A data não pode ser anterior à entrada do lote (${formatarData(lote.dataEntrada)}).`;
		}
		if (!dados.responsavel) return "Selecione o responsável.";
		return null;
	}

	function validarSaldo(dados, lote, listaAtual) {
		const semAtual = movimentacoesSemAtual(listaAtual);
		const listaNova = semAtual.concat([dados]);

		if (dados.tipo === "saida" && primeiroSaldoNegativo(lote, listaNova)) {
			const disponivel = Math.max(0, saldoDisponivelNaData(lote, semAtual, dados.data));
			return `Quantidade maior que o saldo do lote ${lote.numeroLote || ""}. ` +
				`Saldo disponível para saída: ${disponivel}.`;
		}

		// Se o lote mudou na edição, confere também o lote antigo
		const afetados = [lote];
		if (movimentacaoOriginal && String(movimentacaoOriginal.loteId) !== String(lote.id)) {
			const loteOriginal = buscarLote(movimentacaoOriginal.loteId);
			if (loteOriginal) afetados.push(loteOriginal);
		}

		for (const loteAfetado of afetados) {
			const negativo = primeiroSaldoNegativo(loteAfetado, listaNova);
			if (negativo) {
				return `Não é possível salvar: o saldo do lote ${loteAfetado.numeroLote || ""} ficaria negativo ` +
					`(${negativo.saldo}) em ${formatarData(negativo.data)}, porque há saídas registradas que dependem desta entrada.`;
			}
		}
		return null;
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		esconderErro();

		const loteEscolhido = buscarLote(selectLote.value);
		const dados = {
			produtoId: loteEscolhido ? String(loteEscolhido.produtoId) : "",
			loteId: loteEscolhido ? String(loteEscolhido.id) : "",
			tipo: selectTipo.value,
			motivo: selectMotivo.value,
			quantidade: quantidadeInformada(),
			data: campoData.value,
			observacao: campoObservacao.value.trim(),
			responsavel: selectResponsavel.value
		};

		const erroCampos = validarCampos(dados, loteEscolhido);
		if (erroCampos) {
			mostrarErro(erroCampos);
			return;
		}

		btnSalvar.disabled = true;

		// Busca de novo para validar o saldo com os dados mais recentes
		Promise.all([buscar("lotes"), buscar("movimentacoes")])
			.then(([listaLotes, listaMovimentacoes]) => {
				lotes = listaLotes || [];
				movimentacoes = listaMovimentacoes || [];

				const lote = buscarLote(dados.loteId);
				if (!lote) {
					mostrarErro("O lote escolhido não existe mais. Recarregue a página.");
					btnSalvar.disabled = false;
					return;
				}

				const erroSaldo = validarSaldo(dados, lote, movimentacoes);
				if (erroSaldo) {
					atualizarSaldo();
					mostrarErro(erroSaldo);
					btnSalvar.disabled = false;
					return;
				}

				const metodo = idMovimentacao ? "PUT" : "POST";
				const url = idMovimentacao
					? `${API_BASE}/movimentacoes/${encodeURIComponent(idMovimentacao)}`
					: `${API_BASE}/movimentacoes`;
				const corpo = idMovimentacao ? Object.assign({ id: String(idMovimentacao) }, dados) : dados;

				return fetch(url, {
					method: metodo,
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(corpo)
				}).then(resposta => {
					if (!resposta.ok) throw new Error("Erro na API: " + resposta.status);
					window.location.href = "index.html?sucesso=" + (idMovimentacao ? "alterada" : "cadastrada");
				});
			})
			.catch(erro => {
				console.error("Erro ao salvar movimentação:", erro);
				mostrarErro("Não foi possível salvar a movimentação. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});

	selectProduto.addEventListener("change", () => preencherLotes(""));
	selectLote.addEventListener("change", atualizarSaldo);
	selectTipo.addEventListener("change", () => {
		preencherMotivos(selectMotivo.value);
		atualizarSaldo();
	});
	selectMotivo.addEventListener("change", atualizarAviso);
	campoQuantidade.addEventListener("input", atualizarSaldo);
	campoData.addEventListener("change", atualizarAviso);

	document.getElementById("btn-cancelar").addEventListener("click", () => {
		window.location.href = "index.html";
	});

	carregarTela();
});
