document.addEventListener("DOMContentLoaded", function () {
	// 1. Lê a URL para ver se tem um ID (ex: form.html?id=2)
	const urlParams = new URLSearchParams(window.location.search);
	const idCategoria = urlParams.get("id");

	const form = document.getElementById("form-categoria");
	const tituloTela = document.getElementById("titulo-tela");
	const mensagemErro = document.getElementById("mensagem-erro");
	const btnSalvar = form.querySelector("button[type='submit']");
	const REGEX_COR = /^#[0-9a-fA-F]{6}$/;

	function mostrarErro(texto) {
		mensagemErro.textContent = texto;
		mensagemErro.style.display = "block";
	}

	function esconderErro() {
		mensagemErro.textContent = "";
		mensagemErro.style.display = "none";
	}

	// Lógica para voltar à listagem
	document.getElementById("btn-cancelar").addEventListener("click", () => {
		window.location.href = "index.html";
	});

	// 2. Se tiver ID, estamos no Modo Edição
	if (idCategoria) {
		tituloTela.textContent = "Editar Categoria";
		carregarDadosCategoria(idCategoria);
	} else {
		tituloTela.textContent = "Nova Categoria";
	}

	// 3. Busca a categoria na API e preenche o formulário
	function carregarDadosCategoria(id) {
		btnSalvar.disabled = true;
		fetch(`${API_BASE}/categorias/${encodeURIComponent(id)}`)
			.then(response => {
				if (response.status === 404) throw new Error("404_NOT_FOUND");
				if (!response.ok) throw new Error("Erro na API: " + response.status);
				return response.json();
			})
			.then(categoria => {
				document.getElementById("nome").value = categoria.nome || "";
				document.getElementById("descricao").value = categoria.descricao || "";
				if (REGEX_COR.test(categoria.cor || "")) {
					document.getElementById("cor").value = categoria.cor;
				}
				btnSalvar.disabled = false;
			})
			.catch(error => {
				console.error("Erro ao carregar categoria:", error);
				if (error.message === "404_NOT_FOUND") {
					mostrarErro("A categoria solicitada não existe. Volte para a listagem e escolha outra.");
				} else {
					mostrarErro("Não foi possível carregar a categoria. Verifique se o JSON Server está rodando e recarregue a página.");
				}
			});
	}

	// 4. Captura o "Salvar"
	form.addEventListener("submit", function (event) {
		event.preventDefault(); // Evita recarregar a página
		esconderErro();

		const dadosCategoria = {
			nome: document.getElementById("nome").value.trim(),
			descricao: document.getElementById("descricao").value.trim(),
			cor: document.getElementById("cor").value
		};

		if (!dadosCategoria.nome || !dadosCategoria.descricao) {
			mostrarErro("Preencha o nome e a descrição da categoria.");
			return;
		}
		if (!REGEX_COR.test(dadosCategoria.cor)) {
			mostrarErro("Escolha uma cor válida no formato #rrggbb.");
			return;
		}

		function atualizarNomeNosProdutos(id, novoNome) {
			return fetch(`${API_BASE}/produtos`)
				.then(resposta => {
					if (!resposta.ok) throw new Error("Erro ao consultar produtos: " + resposta.status);
					return resposta.json();
				})
				.then(produtos => Promise.all((produtos || [])
					.filter(produto => String(produto.categoriaId) === String(id) && produto.categoria !== novoNome)
					.map(produto => fetch(`${API_BASE}/produtos/${encodeURIComponent(produto.id)}`, {
						method: "PATCH",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ categoria: novoNome })
					}).then(resposta => {
						if (!resposta.ok) throw new Error("Erro ao atualizar produto: " + resposta.status);
					}))));
		}

		// Se tem ID, atualiza (PATCH). Se não tem, cria (POST).
		const metodo = idCategoria ? "PATCH" : "POST";
		const urlFetch = idCategoria
			? `${API_BASE}/categorias/${encodeURIComponent(idCategoria)}`
			: `${API_BASE}/categorias`;

		btnSalvar.disabled = true;
		fetch(urlFetch, {
			method: metodo,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(dadosCategoria)
		})
			.then(response => {
				if (!response.ok) throw new Error("Erro na API: " + response.status);
				// Os produtos guardam o nome da categoria em texto: atualiza neles também
				return idCategoria ? atualizarNomeNosProdutos(idCategoria, dadosCategoria.nome) : null;
			})
			.then(() => {
				alert("Salvo com sucesso!");
				window.location.href = "index.html";
			})
			.catch(error => {
				console.error("Erro ao salvar categoria:", error);
				mostrarErro("Não foi possível salvar a categoria. Verifique se o JSON Server está rodando e tente novamente.");
				btnSalvar.disabled = false;
			});
	});
});
