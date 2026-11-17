document.addEventListener("DOMContentLoaded", function () {
	const listaLotes = document.getElementById("listaLotes");
	const mensagem = document.getElementById("mensagem");
	const mensagemErro = document.getElementById("mensagem-erro");
	const mensagemSucesso = document.getElementById("mensagem-sucesso");
	const btnAtualizar = document.getElementById("btnAtualizar");
	const campoPesquisa = document.getElementById("campoPesquisa");
	const btnCadastrar = document.getElementById("btnCadastrar");

	const ROTULOS_STATUS = {
		vencido: "Vencido",
		critico: "Crítico",
		atencao: "Atenção",
		seguro: "Seguro",
		esgotado: "Esgotado"
	};

	let lotesCarregados = [];
	let produtosCarregados = [];
	let fornecedoresCarregados = [];
	let movimentacoesCarregadas = [];

	btnCadastrar.addEventListener("click", function () {
		window.location.href = "form.html";
	});

	btnAtualizar.addEventListener("click", function () {
		esconderSucesso();
		carregarLotes();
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

	function mesmoId(a, b) {
		return String(a) === String(b);
	}

	function carregarLotes() {
		esconderErro();
		Promise.all([
			buscarJson("/lotes"),
			buscarJson("/produtos"),
			buscarJson("/fornecedores"),
			buscarJson("/movimentacoes")
		]).then(function (dados) {
			lotesCarregados = dados[0] || [];
			produtosCarregados = dados[1] || [];
			fornecedoresCarregados = dados[2] || [];
			movimentacoesCarregadas = dados[3] || [];
			aplicarFiltro();
		}).catch(function (erro) {
			console.error("Erro ao carregar lotes:", erro);
			lotesCarregados = [];
			listaLotes.innerHTML = "";
			mensagem.style.display = "none";
			mostrarErro("Não foi possível carregar os lotes. Verifique se o JSON Server está rodando e clique em Atualizar.");
		});
	}

	function nomeProduto(lote) {
		const produto = produtosCarregados.find(function (p) { return mesmoId(p.id, lote.produtoId); });
		return produto ? produto.nome : "";
	}

	function nomeFornecedor(lote) {
		const fornecedor = fornecedoresCarregados.find(function (f) { return mesmoId(f.id, lote.fornecedorId); });
		if (!fornecedor) return "";
		return fornecedor.ativo === false ? fornecedor.razaoSocial + " (inativo)" : fornecedor.razaoSocial;
	}

	function textoDias(dias) {
		if (dias < 0) {
			const passados = -dias;
			return "venceu há " + passados + (passados === 1 ? " dia" : " dias");
		}
		if (dias === 0) return "vence hoje";
		return dias + (dias === 1 ? " dia" : " dias");
	}

	// Esgotado vale mais que a validade
	function situacao(lote, saldo) {
		if (saldo <= 0) return "esgotado";
		if (!lote.dataValidade) return "";
		return statusValidade(lote.dataValidade).codigo;
	}

	// PVPS: vence primeiro fica no topo, esgotados no fim
	function ordenar(itens) {
		return itens.sort(function (a, b) {
			const esgotadoA = a.saldo <= 0 ? 1 : 0;
			const esgotadoB = b.saldo <= 0 ? 1 : 0;
			if (esgotadoA !== esgotadoB) return esgotadoA - esgotadoB;
			const validadeA = a.lote.dataValidade || "9999-12-31";
			const validadeB = b.lote.dataValidade || "9999-12-31";
			return validadeA.localeCompare(validadeB) ||
				String(a.lote.numeroLote || "").localeCompare(String(b.lote.numeroLote || ""), "pt-BR");
		});
	}

	function criarCelula(texto, classe) {
		const celula = document.createElement("td");
		celula.textContent = (texto === undefined || texto === null || texto === "") ? "-" : texto;
		if (classe) celula.className = classe;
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

	function criarCelulaStatus(codigo) {
		const celula = document.createElement("td");
		celula.className = "sem-quebra";
		if (!codigo) {
			celula.textContent = "-";
			return celula;
		}
		const bolinha = document.createElement("span");
		bolinha.className = "status-lote status-" + codigo;
		bolinha.setAttribute("aria-hidden", "true");
		celula.appendChild(bolinha);
		celula.appendChild(document.createTextNode(ROTULOS_STATUS[codigo]));
		return celula;
	}

	function mostrarLotes(itens) {
		listaLotes.innerHTML = "";

		if (!itens || itens.length === 0) {
			mensagem.style.display = "block";
			return;
		}

		mensagem.style.display = "none";

		itens.forEach(function (item) {
			const lote = item.lote;
			const codigo = situacao(lote, item.saldo);
			const linha = document.createElement("tr");
			if (codigo === "esgotado") linha.classList.add("lote-esgotado");

			linha.appendChild(criarCelula(nomeProduto(lote)));
			linha.appendChild(criarCelula(lote.numeroLote, "sem-quebra"));
			linha.appendChild(criarCelula(nomeFornecedor(lote)));
			linha.appendChild(criarCelula(lote.quantidade));
			linha.appendChild(criarCelula(String(item.saldo), "coluna-saldo"));
			linha.appendChild(criarCelula(formatarData(lote.dataEntrada), "sem-quebra"));
			linha.appendChild(criarCelula(formatarData(lote.dataValidade), "sem-quebra"));
			linha.appendChild(criarCelula(lote.dataValidade ? textoDias(diasAte(lote.dataValidade)) : "-", "sem-quebra"));
			linha.appendChild(criarCelulaStatus(codigo));

			linha.appendChild(criarBotao("Editar", "btn-editar", function () {
				window.location.href = "form.html?id=" + encodeURIComponent(lote.id);
			}));
			linha.appendChild(criarBotao("Excluir", "btn-excluir", function () {
				excluirLote(lote);
			}));

			listaLotes.appendChild(linha);
		});
	}

	function descreverLote(lote) {
		const produto = nomeProduto(lote);
		return produto ? `"${lote.numeroLote}" (${produto})` : `"${lote.numeroLote}"`;
	}

	// O JSON Server apaga em cascata: não excluir se o lote tiver movimentações ou promoções
	function excluirLote(lote) {
		esconderErro();
		esconderSucesso();

		Promise.all([buscarJson("/movimentacoes"), buscarJson("/promocoes")])
			.then(function (dados) {
				const movimentacoes = (dados[0] || []).filter(function (m) { return mesmoId(m.loteId, lote.id); }).length;
				const promocoes = (dados[1] || []).filter(function (p) { return mesmoId(p.loteId, lote.id); }).length;

				const partes = [];
				if (movimentacoes > 0) partes.push(movimentacoes + " movimentação(ões)");
				if (promocoes > 0) partes.push(promocoes + " promoção(ões)");
				if (partes.length > 0) {
					mostrarErro(`Não é possível excluir o lote ${descreverLote(lote)}: o lote tem ${partes.join(" e ")}. Lote que acabou fica registrado com saldo 0.`);
					return;
				}

				const confirmar = confirm(`Deseja realmente excluir o lote ${descreverLote(lote)}?`);
				if (!confirmar) return;

				return fetch(`${API_BASE}/lotes/${encodeURIComponent(lote.id)}`, { method: "DELETE" })
					.then(function (resposta) {
						if (!resposta.ok) throw new Error("Erro ao excluir: " + resposta.status);
						mostrarSucesso(`Lote ${descreverLote(lote)} excluído com sucesso.`);
						carregarLotes();
					});
			})
			.catch(function (erro) {
				console.error("Erro ao excluir lote:", erro);
				mostrarErro("Não foi possível excluir o lote. Verifique se o JSON Server está rodando e tente novamente.");
			});
	}

	function aplicarFiltro() {
		const textoPesquisa = campoPesquisa.value.trim().toLowerCase();

		const itens = lotesCarregados
			.filter(function (lote) {
				const campos = [nomeProduto(lote), lote.numeroLote, nomeFornecedor(lote)];
				return campos.some(function (campo) {
					return String(campo || "").toLowerCase().includes(textoPesquisa);
				});
			})
			.map(function (lote) {
				return { lote: lote, saldo: saldoDoLote(lote, movimentacoesCarregadas) };
			});

		mostrarLotes(ordenar(itens));
	}

	carregarLotes();
});
