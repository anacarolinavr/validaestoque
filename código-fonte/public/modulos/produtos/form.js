// O estoque não é gravado no produto, ele vem dos lotes (estoque.js)
document.addEventListener("DOMContentLoaded", function () {
	const urlParams = new URLSearchParams(window.location.search);
	const idProduto = urlParams.get("id");

	const form = document.getElementById("form-produto");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemSucesso = document.getElementById("mensagem-sucesso");
	const btnSalvar = document.getElementById("btn-salvar");
	const btnGerar = document.getElementById("btn-gerar");
	const btnLeitor = document.getElementById("btn-leitor");

	const campoNome = document.getElementById("nome");
	const campoCodigo = document.getElementById("codigo");
	const campoCodigoBarras = document.getElementById("codigoBarras");
	const campoUnidade = document.getElementById("unidadeMedida");
	const campoEstoqueMinimo = document.getElementById("estoqueMinimo");
	const selectCategoria = document.getElementById("categoriaId");
	const selectFornecedor = document.getElementById("fornecedorId");
	const campoPreco = document.getElementById("precoVenda");
	const campoMargem = document.getElementById("margemLucro");

	const REGEX_CODIGO_BARRAS = /^\d+$/;

	let categorias = [];
	let fornecedores = [];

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

	function gerarCodigo() {
		const caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
		let sufixo = "";
		for (let i = 0; i < 6; i++) {
			sufixo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
		}
		return "PRD-" + sufixo;
	}

	function preencherSelect(select, registros, rotulo, textoVazio) {
		select.innerHTML = "";
		const opcaoVazia = document.createElement("option");
		opcaoVazia.value = "";
		opcaoVazia.textContent = registros.length > 0 ? "Selecione..." : textoVazio;
		select.appendChild(opcaoVazia);

		registros.forEach(function (registro) {
			const opcao = document.createElement("option");
			opcao.value = String(registro.id);
			opcao.textContent = rotulo(registro);
			select.appendChild(opcao);
		});
	}

	function preencherFormulario(produto) {
		campoNome.value = produto.nome || "";
		campoCodigo.value = produto.codigo || gerarCodigo();
		campoCodigoBarras.value = produto.codigoBarras || "";
		campoUnidade.value = produto.unidadeMedida || "";
		campoEstoqueMinimo.value = produto.estoqueMinimo ?? "";
		campoPreco.value = produto.precoVenda ?? "";
		campoMargem.value = produto.margemLucro ?? "";

		// Se o id não estiver mais na lista, o usuário escolhe de novo
		if (categorias.some(function (c) { return String(c.id) === String(produto.categoriaId); })) {
			selectCategoria.value = String(produto.categoriaId);
		}
		if (fornecedores.some(function (f) { return String(f.id) === String(produto.fornecedorId); })) {
			selectFornecedor.value = String(produto.fornecedorId);
		}
	}

	function carregarTela() {
		btnSalvar.disabled = true;

		const buscas = [buscarJson("/categorias"), buscarJson("/fornecedores")];
		if (idProduto) buscas.push(buscarJson("/produtos/" + encodeURIComponent(idProduto)));

		Promise.all(buscas)
			.then(function (dados) {
				categorias = dados[0] || [];
				fornecedores = dados[1] || [];

				preencherSelect(selectCategoria, categorias, function (c) { return c.nome; },
					"Nenhuma categoria cadastrada");
				// Fornecedor inativo some da lista, menos o que já é do produto
				const fornecedorAtualId = idProduto && dados[2] ? String(dados[2].fornecedorId) : null;
				const fornecedoresDoSelect = fornecedores.filter(function (f) {
					return f.ativo !== false || String(f.id) === fornecedorAtualId;
				});
				preencherSelect(selectFornecedor, fornecedoresDoSelect, function (f) {
					return f.ativo === false ? f.razaoSocial + " (inativo)" : f.razaoSocial;
				}, "Nenhum fornecedor ativo cadastrado");

				if (idProduto) {
					preencherFormulario(dados[2]);
				} else {
					campoCodigo.value = gerarCodigo();
				}

				if (categorias.length === 0 || fornecedoresDoSelect.length === 0) {
					mostrarErro("Cadastre ao menos uma categoria e um fornecedor antes de cadastrar produtos.");
				}
				btnSalvar.disabled = false;
			})
			.catch(function (erro) {
				console.error("Erro ao carregar o formulário:", erro);
				if (erro.message === "404_NOT_FOUND") {
					mostrarErro("O produto solicitado não existe. Volte para a listagem e escolha outro.");
				} else {
					mostrarErro("Não foi possível carregar os dados. Verifique se o JSON Server está rodando e recarregue a página.");
				}
			});
	}

	function lerFormulario() {
		const categoria = categorias.find(function (c) { return String(c.id) === selectCategoria.value; });
		const fornecedor = fornecedores.find(function (f) { return String(f.id) === selectFornecedor.value; });

		return {
			nome: campoNome.value.trim(),
			codigo: campoCodigo.value.trim(),
			codigoBarras: campoCodigoBarras.value.trim(),
			unidadeMedida: campoUnidade.value.trim(),
			estoqueMinimo: campoEstoqueMinimo.value.trim() === "" ? NaN : Number(campoEstoqueMinimo.value),
			categoriaId: categoria ? String(categoria.id) : "",
			categoria: categoria ? categoria.nome : "",
			precoVenda: campoPreco.value.trim() === "" ? NaN : Number(campoPreco.value),
			margemLucro: campoMargem.value.trim() === "" ? NaN : Number(campoMargem.value),
			fornecedorId: fornecedor ? String(fornecedor.id) : "",
			fornecedor: fornecedor ? fornecedor.razaoSocial : ""
		};
	}

	function validar(produto) {
		const erros = [];
		if (!produto.nome) erros.push("Informe o nome do produto.");
		if (!produto.codigo) erros.push("O código interno não foi gerado. Clique em Gerar.");
		if (!produto.codigoBarras) {
			erros.push("Informe o código de barras.");
		} else if (!REGEX_CODIGO_BARRAS.test(produto.codigoBarras)) {
			erros.push("O código de barras deve ter somente números.");
		}
		if (!produto.unidadeMedida) erros.push("Informe a unidade de medida (ex.: un, kg, l, pct).");
		if (!Number.isInteger(produto.estoqueMinimo) || produto.estoqueMinimo < 0) {
			erros.push("O estoque mínimo deve ser um número inteiro maior ou igual a 0.");
		}
		if (!produto.categoriaId) erros.push("Selecione a categoria.");
		if (!produto.fornecedorId) erros.push("Selecione o fornecedor.");
		if (!Number.isFinite(produto.precoVenda) || produto.precoVenda <= 0) {
			erros.push("O preço de venda deve ser maior que zero.");
		}
		if (!Number.isFinite(produto.margemLucro) || produto.margemLucro < 0) {
			erros.push("A margem de lucro deve ser maior ou igual a 0.");
		}
		return erros;
	}

	// Códigos não podem repetir. Devolve a mensagem de erro ou "" se estiver tudo certo
	function verificarUnicidade(produto) {
		return buscarJson("/produtos").then(function (produtos) {
			const outros = (produtos || []).filter(function (p) {
				return !idProduto || String(p.id) !== String(idProduto);
			});

			const mesmoCodigoBarras = outros.find(function (p) {
				return String(p.codigoBarras || "").trim() === produto.codigoBarras;
			});
			if (mesmoCodigoBarras) {
				return `O código de barras ${produto.codigoBarras} já está cadastrado no produto "${mesmoCodigoBarras.nome}". Informe outro código.`;
			}

			function codigoEmUso(codigo) {
				return outros.some(function (p) { return String(p.codigo || "").trim() === codigo; });
			}
			if (codigoEmUso(produto.codigo)) {
				if (idProduto) {
					return `O código interno ${produto.codigo} já está em uso por outro produto.`;
				}
				let novoCodigo = gerarCodigo();
				while (codigoEmUso(novoCodigo)) novoCodigo = gerarCodigo();
				produto.codigo = novoCodigo;
				campoCodigo.value = novoCodigo;
			}
			return "";
		});
	}

	// O PUT troca o registro inteiro e já tira campos antigos como estoqueAtual
	function gravar(produto) {
		const metodo = idProduto ? "PUT" : "POST";
		const url = idProduto
			? `${API_BASE}/produtos/${encodeURIComponent(idProduto)}`
			: `${API_BASE}/produtos`;

		return fetch(url, {
			method: metodo,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(produto)
		}).then(function (resposta) {
			if (!resposta.ok) throw new Error("Erro na API: " + resposta.status);
			return resposta.json();
		});
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		esconderMensagens();

		const produto = lerFormulario();
		const erros = validar(produto);
		if (erros.length > 0) {
			mostrarErros(erros);
			return;
		}

		btnSalvar.disabled = true;
		verificarUnicidade(produto)
			.then(function (erroUnicidade) {
				if (erroUnicidade) {
					mostrarErro(erroUnicidade);
					btnSalvar.disabled = false;
					return;
				}
				return gravar(produto)
					.then(function () {
						// As vendas perdidas guardam o nome do produto, então atualiza lá também
						return idProduto ? atualizarNomeNasVendasPerdidas(idProduto, produto.nome) : null;
					})
					.then(mostrarSucessoEVoltar);
			})
			.catch(function (erro) {
				console.error("Erro ao salvar produto:", erro);
				mostrarErro("Não foi possível salvar o produto. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});

	function atualizarNomeNasVendasPerdidas(id, novoNome) {
		return buscarJson("/vendasPerdidas").then(function (vendas) {
			return Promise.all((vendas || [])
				.filter(function (venda) {
					return String(venda.produtoId) === String(id) && venda.nomeProduto !== novoNome;
				})
				.map(function (venda) {
					return fetch(`${API_BASE}/vendasPerdidas/${encodeURIComponent(venda.id)}`, {
						method: "PATCH",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ nomeProduto: novoNome })
					}).then(function (resposta) {
						if (!resposta.ok) throw new Error("Erro ao atualizar venda perdida: " + resposta.status);
					});
				}));
		});
	}

	function mostrarSucessoEVoltar() {
		mensagemSucesso.textContent = idProduto
			? "Produto atualizado com sucesso! Voltando para a listagem..."
			: "Produto cadastrado com sucesso! Voltando para a listagem...";
		mensagemSucesso.style.display = "block";
		setTimeout(function () {
			window.location.href = "index.html";
		}, 1200);
	}

	document.getElementById("btn-cancelar").addEventListener("click", function () {
		window.location.href = "index.html";
	});

	if (idProduto) {
		btnGerar.style.display = "none";
	} else {
		btnGerar.addEventListener("click", function () {
			campoCodigo.value = gerarCodigo();
		});
	}

	// Simula o leitor de código de barras
	btnLeitor.addEventListener("click", function () {
		const valor = prompt("Digite ou escaneie o código de barras:");
		if (valor) campoCodigoBarras.value = valor.replace(/\D/g, "").slice(0, 20);
	});

	campoCodigoBarras.addEventListener("input", function () {
		campoCodigoBarras.value = campoCodigoBarras.value.replace(/\D/g, "");
	});

	tituloTela.textContent = idProduto ? "Editar Produto" : "Cadastrar Produto";
	carregarTela();
});
