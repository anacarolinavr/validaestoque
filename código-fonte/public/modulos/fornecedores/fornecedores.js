document.addEventListener("DOMContentLoaded", function () {
	const listaFornecedores = document.getElementById("listaFornecedores");
	const mensagem = document.getElementById("mensagem");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemSucesso = document.getElementById("mensagem-sucesso");
	const btnAtualizar = document.getElementById("btnAtualizar");
	const btnCadastrar = document.getElementById("btnCadastrar");
	const campoPesquisa = document.getElementById("campoPesquisa");
	const filtroStatus = document.getElementById("filtroStatus");

	const REGEX_COR = /^#[0-9a-fA-F]{6}$/;

	let fornecedoresCarregados = [];
	let categoriasCarregadas = [];

	btnCadastrar.addEventListener("click", function () {
		window.location.href = "form.html";
	});

	btnAtualizar.addEventListener("click", function () {
		esconderSucesso();
		carregarFornecedores();
	});

	campoPesquisa.addEventListener("input", aplicarFiltro);
	filtroStatus.addEventListener("change", aplicarFiltro);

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

	function carregarFornecedores() {
		esconderErro();
		Promise.all([
			buscarJson("/fornecedores"),
			buscarJson("/categorias")
		]).then(function (dados) {
			fornecedoresCarregados = dados[0] || [];
			categoriasCarregadas = dados[1] || [];
			aplicarFiltro();
		}).catch(function (erro) {
			console.error("Erro ao carregar fornecedores:", erro);
			fornecedoresCarregados = [];
			listaFornecedores.innerHTML = "";
			mensagem.style.display = "none";
			mostrarErro("Não foi possível carregar os fornecedores. Verifique se o JSON Server está rodando e clique em Atualizar.");
		});
	}

	// Registro sem o campo "ativo" conta como ativo
	function estaAtivo(fornecedor) {
		return fornecedor.ativo !== false;
	}

	function categoriasDoFornecedor(fornecedor) {
		const ids = (fornecedor.categoriasFornecidas || []).map(String);
		return categoriasCarregadas.filter(function (categoria) {
			return ids.includes(String(categoria.id));
		});
	}

	function nomesDasCategorias(fornecedor) {
		return categoriasDoFornecedor(fornecedor).map(function (categoria) {
			return categoria.nome;
		}).join(", ");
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

	function criarCelulaEmail(email) {
		const celula = document.createElement("td");
		const texto = String(email || "").trim();
		if (!texto) {
			celula.textContent = "-";
			return celula;
		}
		const link = document.createElement("a");
		link.href = "mailto:" + texto;
		link.textContent = texto;
		celula.appendChild(link);
		return celula;
	}

	function criarCelulaCategorias(fornecedor) {
		const celula = document.createElement("td");
		const categorias = categoriasDoFornecedor(fornecedor);
		if (categorias.length === 0) {
			celula.textContent = "-";
			return celula;
		}
		categorias.forEach(function (categoria) {
			const etiqueta = document.createElement("span");
			etiqueta.className = "etiqueta-categoria";
			if (REGEX_COR.test(categoria.cor || "")) {
				const bolinha = document.createElement("span");
				bolinha.className = "bolinha-cor";
				bolinha.style.backgroundColor = categoria.cor;
				etiqueta.appendChild(bolinha);
			}
			etiqueta.appendChild(document.createTextNode(categoria.nome || "-"));
			celula.appendChild(etiqueta);
		});
		return celula;
	}

	function criarCelulaStatus(fornecedor) {
		const celula = document.createElement("td");
		const ativo = estaAtivo(fornecedor);

		const selo = document.createElement("span");
		selo.className = "selo " + (ativo ? "selo-ativo" : "selo-inativo");
		selo.textContent = ativo ? "Ativo" : "Inativo";
		celula.appendChild(selo);

		const botao = document.createElement("button");
		botao.type = "button";
		botao.className = "btn-status";
		botao.textContent = ativo ? "Inativar" : "Ativar";
		botao.addEventListener("click", function () {
			trocarStatus(fornecedor, botao);
		});
		celula.appendChild(botao);
		return celula;
	}

	function mostrarFornecedores(fornecedores) {
		listaFornecedores.innerHTML = "";

		if (!fornecedores || fornecedores.length === 0) {
			mensagem.style.display = "block";
			return;
		}

		mensagem.style.display = "none";

		fornecedores.forEach(function (fornecedor) {
			const linha = document.createElement("tr");
			if (!estaAtivo(fornecedor)) linha.classList.add("fornecedor-inativo");

			linha.appendChild(criarCelula(fornecedor.razaoSocial));
			const celulaCnpj = criarCelula(fornecedor.cnpj);
			celulaCnpj.className = "sem-quebra";
			linha.appendChild(celulaCnpj);
			const celulaTelefone = criarCelula(fornecedor.telefone);
			celulaTelefone.className = "sem-quebra";
			linha.appendChild(celulaTelefone);
			linha.appendChild(criarCelulaEmail(fornecedor.email));
			linha.appendChild(criarCelulaCategorias(fornecedor));
			linha.appendChild(criarCelulaStatus(fornecedor));

			linha.appendChild(criarBotao("Editar", "btn-editar", function () {
				window.location.href = "form.html?id=" + encodeURIComponent(fornecedor.id);
			}));
			linha.appendChild(criarBotao("Excluir", "btn-excluir", function () {
				excluirFornecedor(fornecedor);
			}));

			listaFornecedores.appendChild(linha);
		});
	}

	function trocarStatus(fornecedor, botao) {
		esconderErro();
		esconderSucesso();
		const novoStatus = !estaAtivo(fornecedor);
		botao.disabled = true;

		fetch(`${API_BASE}/fornecedores/${encodeURIComponent(fornecedor.id)}`, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ ativo: novoStatus })
		})
			.then(function (resposta) {
				if (!resposta.ok) throw new Error("Erro ao trocar o status: " + resposta.status);
				mostrarSucesso(`Fornecedor "${fornecedor.razaoSocial}" ${novoStatus ? "ativado" : "inativado"} com sucesso.`);
				carregarFornecedores();
			})
			.catch(function (erro) {
				console.error("Erro ao trocar o status do fornecedor:", erro);
				mostrarErro("Não foi possível trocar o status do fornecedor. Verifique se o JSON Server está rodando e tente novamente.");
				botao.disabled = false;
			});
	}

	// Compara os ids como texto para não depender do tipo
	function contarVinculos(fornecedorId) {
		return Promise.all([buscarJson("/produtos"), buscarJson("/lotes")]).then(function (dados) {
			function contar(lista) {
				return (lista || []).filter(function (registro) {
					return String(registro.fornecedorId) === String(fornecedorId);
				}).length;
			}
			return { produtos: contar(dados[0]), lotes: contar(dados[1]) };
		});
	}

	function descreverVinculos(contagem) {
		const partes = [];
		if (contagem.produtos > 0) partes.push(contagem.produtos + " produto(s)");
		if (contagem.lotes > 0) partes.push(contagem.lotes + " lote(s)");
		return partes.join(" e ");
	}

	// Só exclui fornecedor inativo e sem produtos ou lotes (o JSON Server apagaria em cascata)
	function excluirFornecedor(fornecedor) {
		esconderErro();
		esconderSucesso();

		if (estaAtivo(fornecedor)) {
			mostrarErro(`Não é possível excluir "${fornecedor.razaoSocial}": o fornecedor está ativo. Inative o fornecedor antes de excluir.`);
			return;
		}

		contarVinculos(fornecedor.id)
			.then(function (contagem) {
				const descricao = descreverVinculos(contagem);
				if (descricao) {
					mostrarErro(`Não é possível excluir "${fornecedor.razaoSocial}": o fornecedor tem ${descricao} vinculado(s).`);
					return;
				}

				const confirmar = confirm(`Deseja realmente excluir o fornecedor "${fornecedor.razaoSocial}"?`);
				if (!confirmar) return;

				return fetch(`${API_BASE}/fornecedores/${encodeURIComponent(fornecedor.id)}`, { method: "DELETE" })
					.then(function (resposta) {
						if (!resposta.ok) throw new Error("Erro ao excluir: " + resposta.status);
						mostrarSucesso(`Fornecedor "${fornecedor.razaoSocial}" excluído com sucesso.`);
						carregarFornecedores();
					});
			})
			.catch(function (erro) {
				console.error("Erro ao excluir fornecedor:", erro);
				mostrarErro("Não foi possível excluir o fornecedor. Verifique se o JSON Server está rodando e tente novamente.");
			});
	}

	function aplicarFiltro() {
		const textoPesquisa = campoPesquisa.value.trim().toLowerCase();
		const digitosPesquisa = textoPesquisa.replace(/\D/g, "");
		const status = filtroStatus.value;

		const filtrados = fornecedoresCarregados.filter(function (fornecedor) {
			if (status === "ativos" && !estaAtivo(fornecedor)) return false;
			if (status === "inativos" && estaAtivo(fornecedor)) return false;

			const campos = [
				fornecedor.razaoSocial,
				nomesDasCategorias(fornecedor),
				fornecedor.cnpj,
				fornecedor.telefone,
				fornecedor.email
			];
			const achouTexto = campos.some(function (campo) {
				return String(campo || "").toLowerCase().includes(textoPesquisa);
			});
			if (achouTexto) return true;

			// Busca só por números (ex.: "12345678" acha "12.345.678/0001-95")
			if (digitosPesquisa && digitosPesquisa === textoPesquisa.replace(/[\s.\/()-]/g, "")) {
				return [fornecedor.cnpj, fornecedor.telefone].some(function (campo) {
					return String(campo || "").replace(/\D/g, "").includes(digitosPesquisa);
				});
			}
			return false;
		});

		mostrarFornecedores(filtrados);
	}

	carregarFornecedores();
});
