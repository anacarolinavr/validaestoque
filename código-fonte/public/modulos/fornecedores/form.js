document.addEventListener("DOMContentLoaded", function () {
	const urlParams = new URLSearchParams(window.location.search);
	const idFornecedor = urlParams.get("id");

	const form = document.getElementById("form-fornecedor");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemSucesso = document.getElementById("mensagem-sucesso");
	const btnSalvar = document.getElementById("btn-salvar");

	const campoRazaoSocial = document.getElementById("razaoSocial");
	const campoCnpj = document.getElementById("cnpj");
	const campoTelefone = document.getElementById("telefone");
	const campoEmail = document.getElementById("email");
	const campoAtivo = document.getElementById("ativo");
	const listaCategorias = document.getElementById("listaCategorias");

	const REGEX_COR = /^#[0-9a-fA-F]{6}$/;
	const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	let categorias = [];
	let cnpjOriginal = "";
	let razaoSocialOriginal = "";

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

	function somenteDigitos(texto) {
		return String(texto || "").replace(/\D/g, "");
	}

	function mascararCnpj(texto) {
		const d = somenteDigitos(texto).slice(0, 14);
		let saida = d.slice(0, 2);
		if (d.length > 2) saida += "." + d.slice(2, 5);
		if (d.length > 5) saida += "." + d.slice(5, 8);
		if (d.length > 8) saida += "/" + d.slice(8, 12);
		if (d.length > 12) saida += "-" + d.slice(12, 14);
		return saida;
	}

	function mascararTelefone(texto) {
		const d = somenteDigitos(texto).slice(0, 11);
		if (d.length === 0) return "";
		if (d.length <= 2) return "(" + d;
		const ddd = "(" + d.slice(0, 2) + ") ";
		const numero = d.slice(2);
		if (numero.length <= 4) return ddd + numero;
		const corte = d.length === 11 ? 5 : 4;
		return ddd + numero.slice(0, corte) + "-" + numero.slice(corte);
	}

	// Dígitos verificadores do CNPJ (regra da Receita Federal)
	function cnpjValido(cnpj) {
		const d = somenteDigitos(cnpj);
		if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;

		function calcularDigito(base) {
			const pesos = base.length === 12
				? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
				: [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
			let soma = 0;
			for (let i = 0; i < pesos.length; i++) soma += Number(base.charAt(i)) * pesos[i];
			const resto = soma % 11;
			return resto < 2 ? 0 : 11 - resto;
		}

		const primeiro = calcularDigito(d.slice(0, 12));
		const segundo = calcularDigito(d.slice(0, 12) + primeiro);
		return d.slice(12) === String(primeiro) + String(segundo);
	}

	campoCnpj.addEventListener("input", function () {
		campoCnpj.value = mascararCnpj(campoCnpj.value);
	});

	campoTelefone.addEventListener("input", function () {
		campoTelefone.value = mascararTelefone(campoTelefone.value);
	});

	function montarCategorias(marcadas) {
		listaCategorias.innerHTML = "";

		if (categorias.length === 0) {
			const aviso = document.createElement("span");
			aviso.className = "dica-campo";
			aviso.textContent = "Nenhuma categoria cadastrada. Cadastre uma categoria antes de cadastrar fornecedores.";
			listaCategorias.appendChild(aviso);
			return;
		}

		categorias.forEach(function (categoria) {
			const rotulo = document.createElement("label");
			rotulo.className = "opcao-categoria";

			const caixa = document.createElement("input");
			caixa.type = "checkbox";
			caixa.name = "categoria";
			caixa.value = String(categoria.id);
			caixa.checked = marcadas.includes(String(categoria.id));
			rotulo.appendChild(caixa);

			if (REGEX_COR.test(categoria.cor || "")) {
				const bolinha = document.createElement("span");
				bolinha.className = "bolinha-cor";
				bolinha.style.backgroundColor = categoria.cor;
				rotulo.appendChild(bolinha);
			}

			rotulo.appendChild(document.createTextNode(categoria.nome || "-"));
			listaCategorias.appendChild(rotulo);
		});
	}

	function categoriasMarcadas() {
		return Array.from(listaCategorias.querySelectorAll("input[name='categoria']:checked"))
			.map(function (caixa) { return String(caixa.value); });
	}

	function preencherFormulario(fornecedor) {
		campoRazaoSocial.value = fornecedor.razaoSocial || "";
		campoCnpj.value = mascararCnpj(fornecedor.cnpj);
		campoTelefone.value = mascararTelefone(fornecedor.telefone);
		campoEmail.value = fornecedor.email || "";
		// Registro antigo sem o campo conta como ativo
		campoAtivo.checked = fornecedor.ativo !== false;

		cnpjOriginal = somenteDigitos(fornecedor.cnpj);
		razaoSocialOriginal = fornecedor.razaoSocial || "";
	}

	function carregarTela() {
		btnSalvar.disabled = true;

		const buscas = [buscarJson("/categorias")];
		if (idFornecedor) buscas.push(buscarJson("/fornecedores/" + encodeURIComponent(idFornecedor)));

		Promise.all(buscas)
			.then(function (dados) {
				categorias = dados[0] || [];
				let marcadas = [];

				if (idFornecedor) {
					const fornecedor = dados[1];
					preencherFormulario(fornecedor);
					marcadas = (fornecedor.categoriasFornecidas || []).map(String);
				}

				montarCategorias(marcadas);

				if (categorias.length === 0) {
					mostrarErro("Cadastre ao menos uma categoria antes de cadastrar fornecedores.");
					return;
				}
				btnSalvar.disabled = false;
			})
			.catch(function (erro) {
				console.error("Erro ao carregar o formulário:", erro);
				listaCategorias.innerHTML = "";
				if (erro.message === "404_NOT_FOUND") {
					mostrarErro("O fornecedor solicitado não existe. Volte para a listagem e escolha outro.");
				} else {
					mostrarErro("Não foi possível carregar os dados. Verifique se o JSON Server está rodando e recarregue a página.");
				}
			});
	}

	function lerFormulario() {
		return {
			razaoSocial: campoRazaoSocial.value.trim(),
			cnpj: campoCnpj.value.trim(),
			telefone: campoTelefone.value.trim(),
			email: campoEmail.value.trim(),
			categoriasFornecidas: categoriasMarcadas(),
			ativo: campoAtivo.checked
		};
	}

	function validar(fornecedor) {
		const erros = [];
		const digitosCnpj = somenteDigitos(fornecedor.cnpj);
		const digitosTelefone = somenteDigitos(fornecedor.telefone);

		if (!fornecedor.razaoSocial) erros.push("Informe a razão social.");

		if (!fornecedor.cnpj) {
			erros.push("Informe o CNPJ.");
		} else if (digitosCnpj.length !== 14) {
			erros.push("O CNPJ deve ter 14 números, no formato 00.000.000/0000-00.");
		} else if (!cnpjValido(fornecedor.cnpj) && digitosCnpj !== cnpjOriginal) {
			// Na edição, um CNPJ já gravado e não alterado é aceito como está
			erros.push("CNPJ inválido. Confira os números digitados.");
		}

		if (!fornecedor.telefone) {
			erros.push("Informe o telefone.");
		} else if (digitosTelefone.length < 10) {
			erros.push("O telefone deve ter DDD e número, no formato (00) 00000-0000.");
		}

		if (!fornecedor.email) {
			erros.push("Informe o e-mail.");
		} else if (!REGEX_EMAIL.test(fornecedor.email)) {
			erros.push("Informe um e-mail válido (ex.: contato@empresa.com.br).");
		}

		if (fornecedor.categoriasFornecidas.length === 0) {
			erros.push("Marque ao menos uma categoria fornecida.");
		}
		return erros;
	}

	// O CNPJ não pode repetir entre fornecedores (na edição, ignora o próprio)
	function verificarCnpjRepetido(fornecedor) {
		const digitos = somenteDigitos(fornecedor.cnpj);
		return buscarJson("/fornecedores").then(function (fornecedores) {
			const repetido = (fornecedores || []).find(function (f) {
				if (idFornecedor && String(f.id) === String(idFornecedor)) return false;
				return somenteDigitos(f.cnpj) === digitos;
			});
			if (repetido) {
				return `O CNPJ ${fornecedor.cnpj} já está cadastrado no fornecedor "${repetido.razaoSocial}".`;
			}
			return "";
		});
	}

	function gravar(fornecedor) {
		const metodo = idFornecedor ? "PUT" : "POST";
		const url = idFornecedor
			? `${API_BASE}/fornecedores/${encodeURIComponent(idFornecedor)}`
			: `${API_BASE}/fornecedores`;

		return fetch(url, {
			method: metodo,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(fornecedor)
		}).then(function (resposta) {
			if (!resposta.ok) throw new Error("Erro na API: " + resposta.status);
			return resposta.json();
		});
	}

	// Os produtos guardam a razão social em texto: atualiza neles se mudou
	function atualizarNomeNosProdutos(fornecedor) {
		if (!idFornecedor || fornecedor.razaoSocial === razaoSocialOriginal) return Promise.resolve();

		return buscarJson("/produtos").then(function (produtos) {
			const doFornecedor = (produtos || []).filter(function (p) {
				return String(p.fornecedorId) === String(idFornecedor);
			});
			return Promise.all(doFornecedor.map(function (produto) {
				return fetch(`${API_BASE}/produtos/${encodeURIComponent(produto.id)}`, {
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ fornecedor: fornecedor.razaoSocial })
				}).then(function (resposta) {
					if (!resposta.ok) throw new Error("Erro ao atualizar produto: " + resposta.status);
				});
			}));
		});
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		esconderMensagens();

		const fornecedor = lerFormulario();
		const erros = validar(fornecedor);
		if (erros.length > 0) {
			mostrarErros(erros);
			return;
		}

		btnSalvar.disabled = true;
		verificarCnpjRepetido(fornecedor)
			.then(function (erroCnpj) {
				if (erroCnpj) {
					mostrarErro(erroCnpj);
					btnSalvar.disabled = false;
					return;
				}
				return gravar(fornecedor).then(function () {
					return atualizarNomeNosProdutos(fornecedor).then(mostrarSucessoEVoltar, function (erro) {
						console.error("Erro ao atualizar o nome nos produtos:", erro);
						mostrarErro("O fornecedor foi salvo, mas não foi possível atualizar o nome dele nos produtos. Salve o fornecedor de novo.");
						btnSalvar.disabled = false;
					});
				});
			})
			.catch(function (erro) {
				console.error("Erro ao salvar fornecedor:", erro);
				mostrarErro("Não foi possível salvar o fornecedor. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});

	function mostrarSucessoEVoltar() {
		mensagemSucesso.textContent = idFornecedor
			? "Fornecedor atualizado com sucesso! Voltando para a listagem..."
			: "Fornecedor cadastrado com sucesso! Voltando para a listagem...";
		mensagemSucesso.style.display = "block";
		setTimeout(function () {
			window.location.href = "index.html";
		}, 1200);
	}

	document.getElementById("btn-cancelar").addEventListener("click", function () {
		window.location.href = "index.html";
	});

	tituloTela.textContent = idFornecedor ? "Editar Fornecedor" : "Cadastrar Fornecedor";
	carregarTela();
});
