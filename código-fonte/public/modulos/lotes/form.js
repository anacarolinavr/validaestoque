// Cadastrar lote não cria movimentação de entrada: a quantidade já conta no saldo
document.addEventListener("DOMContentLoaded", function () {
	const urlParams = new URLSearchParams(window.location.search);
	const idLote = urlParams.get("id");

	const form = document.getElementById("form-lote");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemSucesso = document.getElementById("mensagem-sucesso");
	const btnSalvar = document.getElementById("btn-salvar");

	const selectProduto = document.getElementById("produto");
	const selectFornecedor = document.getElementById("fornecedor");
	const campoNumeroLote = document.getElementById("numeroLote");
	const campoQuantidade = document.getElementById("quantidade");
	const campoDataEntrada = document.getElementById("dataEntrada");
	const campoDataValidade = document.getElementById("dataValidade");
	const avisoProduto = document.getElementById("aviso-produto");
	const painelSaldo = document.getElementById("painel-saldo");
	const saldoAtual = document.getElementById("saldo-atual");
	const detalheSaldo = document.getElementById("detalhe-saldo");

	let produtos = [];
	let fornecedores = [];
	let loteEditado = null;

	function mostrarErro(texto) {
		mensagemErro.textContent = texto;
		mensagemErro.style.display = "block";
		mensagemErro.scrollIntoView({ behavior: "smooth", block: "center" });
	}

	function mostrarErros(lista) {
		mensagemErro.textContent = "";
		const titulo = document.createElement("strong");
		titulo.textContent = "Corrija os campos abaixo:";
		mensagemErro.appendChild(titulo);
		const itens = document.createElement("ul");
		itens.className = "mb-0";
		lista.forEach(function (texto) {
			const item = document.createElement("li");
			item.textContent = texto;
			itens.appendChild(item);
		});
		mensagemErro.appendChild(itens);
		mensagemErro.style.display = "block";
		mensagemErro.scrollIntoView({ behavior: "smooth", block: "center" });
	}

	function esconderMensagens() {
		mensagemErro.textContent = "";
		mensagemErro.style.display = "none";
		mensagemSucesso.textContent = "";
		mensagemSucesso.style.display = "none";
	}

	function buscarJson(caminho) {
		return fetch(API_BASE + caminho).then(function (resposta) {
			if (resposta.status === 404) throw new Error("404_NOT_FOUND");
			if (!resposta.ok) throw new Error("Erro ao consultar " + caminho + ": " + resposta.status);
			return resposta.json();
		});
	}

	function mesmoId(a, b) {
		return String(a) === String(b);
	}

	function fornecedorAtivo(fornecedor) {
		return fornecedor.ativo !== false;
	}

	function criarOpcao(valor, texto) {
		const opcao = document.createElement("option");
		opcao.value = valor;
		opcao.textContent = texto;
		return opcao;
	}

	function porNome(campo) {
		return function (a, b) {
			return String(a[campo] || "").localeCompare(String(b[campo] || ""), "pt-BR");
		};
	}

	function preencherProdutos() {
		selectProduto.innerHTML = "";
		selectProduto.appendChild(criarOpcao("", produtos.length > 0 ? "Selecione um produto" : "Nenhum produto cadastrado"));
		produtos.slice().sort(porNome("nome")).forEach(function (produto) {
			selectProduto.appendChild(criarOpcao(String(produto.id), produto.nome));
		});
	}

	// Fornecedor inativo só aparece se já for o do lote
	function preencherFornecedores(fornecedorIdAtual) {
		const opcoes = fornecedores.filter(function (fornecedor) {
			return fornecedorAtivo(fornecedor) ||
				(fornecedorIdAtual !== undefined && mesmoId(fornecedor.id, fornecedorIdAtual));
		}).sort(porNome("razaoSocial"));

		selectFornecedor.innerHTML = "";
		selectFornecedor.appendChild(criarOpcao("", opcoes.length > 0 ? "Selecione um fornecedor" : "Nenhum fornecedor ativo cadastrado"));
		opcoes.forEach(function (fornecedor) {
			const rotulo = fornecedorAtivo(fornecedor) ? fornecedor.razaoSocial : fornecedor.razaoSocial + " (inativo)";
			selectFornecedor.appendChild(criarOpcao(String(fornecedor.id), rotulo));
		});
	}

	function existeOpcao(select, valor) {
		return Array.prototype.some.call(select.options, function (opcao) {
			return opcao.value !== "" && opcao.value === String(valor);
		});
	}

	// Já sugere o fornecedor do produto escolhido
	selectProduto.addEventListener("change", function () {
		const produto = produtos.find(function (p) { return mesmoId(p.id, selectProduto.value); });
		if (produto && produto.fornecedorId !== undefined && existeOpcao(selectFornecedor, produto.fornecedorId)) {
			selectFornecedor.value = String(produto.fornecedorId);
		}
	});

	function movimentacoesDoLote(movimentacoes, loteId) {
		return (movimentacoes || []).filter(function (mov) { return mesmoId(mov.loteId, loteId); });
	}

	function mostrarSaldo(lote, movimentacoes) {
		const movs = movimentacoesDoLote(movimentacoes, lote.id);
		let entradas = 0;
		let saidas = 0;
		movs.forEach(function (mov) {
			const quantidade = Number(mov.quantidade) || 0;
			if (mov.tipo === "entrada") entradas += quantidade;
			else if (mov.tipo === "saida") saidas += quantidade;
		});
		saldoAtual.textContent = String(saldoDoLote(lote, movimentacoes));
		detalheSaldo.textContent = `Quantidade de entrada ${Number(lote.quantidade) || 0} + entradas ${entradas} − saídas ${saidas}`;
		painelSaldo.hidden = false;
	}

	function preencherFormulario(lote) {
		if (existeOpcao(selectProduto, lote.produtoId)) selectProduto.value = String(lote.produtoId);
		if (existeOpcao(selectFornecedor, lote.fornecedorId)) selectFornecedor.value = String(lote.fornecedorId);
		campoNumeroLote.value = lote.numeroLote || "";
		campoQuantidade.value = lote.quantidade ?? "";
		campoDataEntrada.value = lote.dataEntrada || "";
		campoDataValidade.value = lote.dataValidade || "";
	}

	function carregarTela() {
		btnSalvar.disabled = true;

		const buscas = [buscarJson("/produtos"), buscarJson("/fornecedores")];
		if (idLote) {
			buscas.push(
				buscarJson("/lotes/" + encodeURIComponent(idLote)),
				buscarJson("/movimentacoes"),
				buscarJson("/promocoes")
			);
		}

		Promise.all(buscas)
			.then(function (dados) {
				produtos = dados[0] || [];
				fornecedores = dados[1] || [];
				preencherProdutos();

				if (idLote) {
					loteEditado = dados[2];
					const movimentacoes = dados[3] || [];
					const promocoes = dados[4] || [];
					preencherFornecedores(loteEditado.fornecedorId);
					preencherFormulario(loteEditado);
					mostrarSaldo(loteEditado, movimentacoes);

					// Com movimentações ou promoções, o produto do lote não pode mudar
					const temDependentes = movimentacoesDoLote(movimentacoes, loteEditado.id).length > 0 ||
						promocoes.some(function (promo) { return mesmoId(promo.loteId, loteEditado.id); });
					if (temDependentes) {
						selectProduto.disabled = true;
						avisoProduto.hidden = false;
					}
				} else {
					preencherFornecedores();
					campoDataEntrada.value = hojeISO();
				}

				if (produtos.length === 0) {
					mostrarErro("Cadastre ao menos um produto antes de cadastrar lotes.");
				}
				btnSalvar.disabled = false;
			})
			.catch(function (erro) {
				console.error("Erro ao carregar o formulário:", erro);
				if (erro.message === "404_NOT_FOUND") {
					mostrarErro("O lote solicitado não existe. Volte para a listagem e escolha outro.");
				} else {
					mostrarErro("Não foi possível carregar os dados. Verifique se o JSON Server está rodando e recarregue a página.");
				}
			});
	}

	function lerFormulario() {
		return {
			produtoId: selectProduto.value,
			fornecedorId: selectFornecedor.value,
			numeroLote: campoNumeroLote.value.trim(),
			quantidade: campoQuantidade.value.trim() === "" ? NaN : Number(campoQuantidade.value),
			dataEntrada: campoDataEntrada.value,
			dataValidade: campoDataValidade.value
		};
	}

	function dataValida(iso) {
		return /^\d{4}-\d{2}-\d{2}$/.test(iso);
	}

	function validar(lote) {
		const erros = [];
		if (!lote.produtoId) erros.push("Selecione o produto.");
		if (!lote.numeroLote) erros.push("Informe o número do lote.");
		if (!Number.isInteger(lote.quantidade) || lote.quantidade <= 0) {
			erros.push("A quantidade de entrada deve ser um número inteiro maior que zero.");
		}
		if (!dataValida(lote.dataEntrada)) erros.push("Informe a data de entrada.");
		if (!dataValida(lote.dataValidade)) {
			erros.push("Informe a data de vencimento.");
		} else if (dataValida(lote.dataEntrada) && lote.dataValidade < lote.dataEntrada) {
			erros.push(`A data de vencimento (${formatarData(lote.dataValidade)}) não pode ser anterior à data de entrada (${formatarData(lote.dataEntrada)}).`);
		}
		if (!lote.fornecedorId) erros.push("Selecione o fornecedor.");
		return erros;
	}

	// Menor quantidade de entrada que não deixa o saldo negativo em nenhum dia
	function quantidadeMinima(loteId, movimentacoes) {
		const movs = movimentacoesDoLote(movimentacoes, loteId).sort(function (a, b) {
			return String(a.data).localeCompare(String(b.data)) ||
				(a.tipo === "entrada" ? 0 : 1) - (b.tipo === "entrada" ? 0 : 1);
		});
		let acumulado = 0;
		let menor = 0;
		let entradas = 0;
		let saidas = 0;
		movs.forEach(function (mov) {
			const quantidade = Number(mov.quantidade) || 0;
			if (mov.tipo === "entrada") {
				acumulado += quantidade;
				entradas += quantidade;
			} else if (mov.tipo === "saida") {
				acumulado -= quantidade;
				saidas += quantidade;
			}
			if (acumulado < menor) menor = acumulado;
		});
		return { minimo: -menor, entradas: entradas, saidas: saidas };
	}

	// Devolve a mensagem de erro ou "" se estiver tudo certo
	function verificarRegras(lote) {
		return Promise.all([buscarJson("/lotes"), buscarJson("/movimentacoes")]).then(function (dados) {
			const lotes = dados[0] || [];
			const movimentacoes = dados[1] || [];

			const repetido = lotes.find(function (outro) {
				return (!idLote || !mesmoId(outro.id, idLote)) &&
					mesmoId(outro.produtoId, lote.produtoId) &&
					String(outro.numeroLote || "").trim().toLowerCase() === lote.numeroLote.toLowerCase();
			});
			if (repetido) {
				const produto = produtos.find(function (p) { return mesmoId(p.id, lote.produtoId); });
				return `O lote ${lote.numeroLote} já está cadastrado para o produto "${produto ? produto.nome : lote.produtoId}". Informe outro número.`;
			}

			if (idLote) {
				// A entrada não pode ser depois da primeira movimentação do lote
				const datasMovimentos = movimentacoes
					.filter(function (mov) { return mesmoId(mov.loteId, idLote); })
					.map(function (mov) { return String(mov.data || ""); })
					.filter(dataValida)
					.sort();
				if (datasMovimentos.length > 0 && lote.dataEntrada > datasMovimentos[0]) {
					return `A data de entrada não pode ser depois de ${formatarData(datasMovimentos[0])}, data da primeira movimentação deste lote.`;
				}

				const limite = quantidadeMinima(idLote, movimentacoes);
				if (lote.quantidade < limite.minimo) {
					return `A quantidade de entrada não pode ser menor que ${limite.minimo}: este lote já teve ${limite.saidas} unidade(s) de saída e ${limite.entradas} de entrada por movimentação, e o saldo não pode ficar negativo.`;
				}
			}
			return "";
		});
	}

	function gravar(lote) {
		const metodo = idLote ? "PUT" : "POST";
		const url = idLote
			? `${API_BASE}/lotes/${encodeURIComponent(idLote)}`
			: `${API_BASE}/lotes`;

		return fetch(url, {
			method: metodo,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(lote)
		}).then(function (resposta) {
			if (!resposta.ok) throw new Error("Erro na API: " + resposta.status);
			return resposta.json();
		});
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		esconderMensagens();

		const lote = lerFormulario();
		const erros = validar(lote);
		if (erros.length > 0) {
			mostrarErros(erros);
			return;
		}

		btnSalvar.disabled = true;
		verificarRegras(lote)
			.then(function (erroRegra) {
				if (erroRegra) {
					mostrarErro(erroRegra);
					btnSalvar.disabled = false;
					return;
				}
				return gravar(lote).then(mostrarSucessoEVoltar);
			})
			.catch(function (erro) {
				console.error("Erro ao salvar lote:", erro);
				mostrarErro("Não foi possível salvar o lote. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});

	function mostrarSucessoEVoltar() {
		mensagemSucesso.textContent = idLote
			? "Lote atualizado com sucesso! Voltando para a listagem..."
			: "Lote cadastrado com sucesso! Voltando para a listagem...";
		mensagemSucesso.style.display = "block";
		setTimeout(function () {
			window.location.href = "index.html";
		}, 1200);
	}

	document.getElementById("btn-cancelar").addEventListener("click", function () {
		window.location.href = "index.html";
	});

	tituloTela.textContent = idLote ? "Editar Lote" : "Cadastrar Lote";
	carregarTela();
});
