// O estoque vem dos lotes e movimentações: produto sem lote tem estoque 0
document.addEventListener("DOMContentLoaded", function () {
	const listaProdutos = document.getElementById("listaProdutos");
	const mensagem = document.getElementById("mensagem");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemSucesso = document.getElementById("mensagem-sucesso");
	const btnAtualizar = document.getElementById("btnAtualizar");
	const campoPesquisa = document.getElementById("campoPesquisa");
	const btnCadastrar = document.getElementById("btnCadastrar");

	const REGEX_COR = /^#[0-9a-fA-F]{6}$/;

	let produtosCarregados = [];
	let categoriasCarregadas = [];
	let fornecedoresCarregados = [];
	let lotesCarregados = [];
	let movimentacoesCarregadas = [];

	btnCadastrar.addEventListener("click", function () {
		window.location.href = "form.html";
	});

	btnAtualizar.addEventListener("click", function () {
		esconderSucesso();
		carregarProdutos();
	});

	campoPesquisa.addEventListener("input", aplicarFiltro);

	function mostrarErro(texto) {
		mensagemErro.textContent = texto;
		mensagemErro.style.display = "block";
	}

	function esconderErro() {
		mensagemErro.textContent = "";
		mensagemErro.style.display = "none";
	}

	function mostrarSucesso(texto) {
		mensagemSucesso.textContent = texto;
		mensagemSucesso.style.display = "block";
	}

	function esconderSucesso() {
		mensagemSucesso.textContent = "";
		mensagemSucesso.style.display = "none";
	}

	function buscarJson(caminho) {
		return fetch(API_BASE + caminho).then(function (resposta) {
			if (!resposta.ok) throw new Error("Erro ao consultar " + caminho + ": " + resposta.status);
			return resposta.json();
		});
	}

	function carregarProdutos() {
		esconderErro();
		Promise.all([
			buscarJson("/produtos"),
			buscarJson("/categorias"),
			buscarJson("/fornecedores"),
			buscarJson("/lotes"),
			buscarJson("/movimentacoes")
		]).then(function (dados) {
			produtosCarregados = dados[0] || [];
			categoriasCarregadas = dados[1] || [];
			fornecedoresCarregados = dados[2] || [];
			lotesCarregados = dados[3] || [];
			movimentacoesCarregadas = dados[4] || [];
			aplicarFiltro();
		}).catch(function (erro) {
			console.error("Erro ao carregar produtos:", erro);
			produtosCarregados = [];
			listaProdutos.innerHTML = "";
			mensagem.style.display = "none";
			mostrarErro("Não foi possível carregar os produtos. Verifique se o JSON Server está rodando e clique em Atualizar.");
		});
	}

	function buscarCategoria(produto) {
		return categoriasCarregadas.find(function (categoria) {
			return String(categoria.id) === String(produto.categoriaId);
		});
	}

	function nomeCategoria(produto) {
		const categoria = buscarCategoria(produto);
		return categoria ? categoria.nome : (produto.categoria || "");
	}

	function nomeFornecedor(produto) {
		const fornecedor = fornecedoresCarregados.find(function (item) {
			return String(item.id) === String(produto.fornecedorId);
		});
		return fornecedor ? fornecedor.razaoSocial : (produto.fornecedor || "");
	}

	function criarCelula(texto) {
		const celula = document.createElement("td");
		celula.textContent = (texto === undefined || texto === null || texto === "") ? "-" : texto;
		return celula;
	}

	function criarBotao(texto, classe, aoClicar) {
		const celula = document.createElement("td");
		const botao = document.createElement("button");
		botao.type = "button";
		botao.className = classe;
		botao.textContent = texto;
		botao.addEventListener("click", aoClicar);
		celula.appendChild(botao);
		return celula;
	}

	function mostrarProdutos(produtos) {
		listaProdutos.innerHTML = "";

		if (!produtos || produtos.length === 0) {
			mensagem.style.display = "block";
			return;
		}

		mensagem.style.display = "none";

		produtos.forEach(function (produto) {
			const linha = document.createElement("tr");
			const estoque = estoqueDoProduto(produto.id, lotesCarregados, movimentacoesCarregadas);
			const minimo = Number(produto.estoqueMinimo) || 0;
			const unidade = produto.unidadeMedida || "";

			linha.appendChild(criarCelula(produto.nome));
			const celulaCodigo = criarCelula(produto.codigo);
			celulaCodigo.className = "sem-quebra";
			linha.appendChild(celulaCodigo);
			linha.appendChild(criarCelula(produto.codigoBarras));

			// A bolinha só aparece se a cor for #rrggbb válida
			const celulaCategoria = document.createElement("td");
			celulaCategoria.className = "sem-quebra";
			const categoria = buscarCategoria(produto);
			if (categoria && REGEX_COR.test(categoria.cor || "")) {
				const bolinha = document.createElement("span");
				bolinha.className = "bolinha-cor";
				bolinha.style.backgroundColor = categoria.cor;
				celulaCategoria.appendChild(bolinha);
			}
			celulaCategoria.appendChild(document.createTextNode(nomeCategoria(produto) || "-"));
			linha.appendChild(celulaCategoria);

			linha.appendChild(criarCelula(nomeFornecedor(produto)));
			linha.appendChild(criarCelula(formatarMoeda(produto.precoVenda)));

			const celulaEstoque = document.createElement("td");
			celulaEstoque.textContent = (estoque + " " + unidade).trim();
			if (estoque <= 0) {
				linha.classList.add("estoque-zerado");
				celulaEstoque.appendChild(criarSelo("Sem estoque", "selo-zerado"));
			} else if (estoque <= minimo) {
				linha.classList.add("estoque-baixo");
				celulaEstoque.appendChild(criarSelo("Estoque baixo", "selo-baixo"));
			}
			linha.appendChild(celulaEstoque);

			linha.appendChild(criarCelula((minimo + " " + unidade).trim()));

			linha.appendChild(criarBotao("Editar", "btn-editar", function () {
				window.location.href = "form.html?id=" + encodeURIComponent(produto.id);
			}));
			linha.appendChild(criarBotao("Excluir", "btn-excluir", function () {
				excluirProduto(produto);
			}));

			listaProdutos.appendChild(linha);
		});
	}

	function criarSelo(texto, classe) {
		const selo = document.createElement("span");
		selo.className = "selo " + classe;
		selo.textContent = texto;
		return selo;
	}

	// Compara como texto para não depender do tipo do id
	function contarDependentes(produtoId) {
		const colecoes = ["lotes", "movimentacoes", "promocoes", "vendasPerdidas"];
		return Promise.all(colecoes.map(function (colecao) {
			return buscarJson("/" + colecao);
		})).then(function (resultados) {
			const contagem = {};
			colecoes.forEach(function (colecao, indice) {
				contagem[colecao] = (resultados[indice] || []).filter(function (registro) {
					return String(registro.produtoId) === String(produtoId);
				}).length;
			});
			return contagem;
		});
	}

	function descreverDependentes(contagem) {
		const partes = [];
		if (contagem.lotes > 0) partes.push(contagem.lotes + " lote(s)");
		if (contagem.movimentacoes > 0) partes.push(contagem.movimentacoes + " movimentação(ões)");
		if (contagem.promocoes > 0) partes.push(contagem.promocoes + " promoção(ões)");
		if (contagem.vendasPerdidas > 0) partes.push(contagem.vendasPerdidas + " venda(s) perdida(s)");
		if (partes.length <= 1) return partes.join("");
		return partes.slice(0, -1).join(", ") + " e " + partes[partes.length - 1];
	}

	// O JSON Server apaga em cascata: não excluir se o produto tiver dependentes
	function excluirProduto(produto) {
		esconderErro();
		esconderSucesso();

		contarDependentes(produto.id)
			.then(function (contagem) {
				const descricao = descreverDependentes(contagem);
				if (descricao) {
					mostrarErro(`Não é possível excluir "${produto.nome}": o produto tem ${descricao}.`);
					return;
				}

				const confirmar = confirm(`Deseja realmente excluir o produto "${produto.nome}"?`);
				if (!confirmar) return;

				return fetch(`${API_BASE}/produtos/${encodeURIComponent(produto.id)}`, { method: "DELETE" })
					.then(function (resposta) {
						if (!resposta.ok) throw new Error("Erro ao excluir: " + resposta.status);
						mostrarSucesso(`Produto "${produto.nome}" excluído com sucesso.`);
						carregarProdutos();
					});
			})
			.catch(function (erro) {
				console.error("Erro ao excluir produto:", erro);
				mostrarErro("Não foi possível excluir o produto. Verifique se o JSON Server está rodando e tente novamente.");
			});
	}

	function aplicarFiltro() {
		const textoPesquisa = campoPesquisa.value.trim().toLowerCase();

		const produtosFiltrados = produtosCarregados.filter(function (produto) {
			const campos = [
				produto.nome,
				produto.codigo,
				produto.codigoBarras,
				nomeCategoria(produto),
				nomeFornecedor(produto)
			];
			return campos.some(function (campo) {
				return String(campo || "").toLowerCase().includes(textoPesquisa);
			});
		});

		mostrarProdutos(produtosFiltrados);
	}

	carregarProdutos();
});
