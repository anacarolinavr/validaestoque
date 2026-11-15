const formulario = document.getElementById("formMovimentacao");

formulario.addEventListener("submit", function (event) {
    event.preventDefault();

    const produto = document.getElementById("produto").value;
    const tipo = document.getElementById("tipo").value;
    const quantidade = document.getElementById("quantidade").value;
    const data = document.getElementById("data").value;
    const motivo = document.getElementById("motivo").value;
    const movimentacao = {
        produtoId: produto,
        tipo: tipo,
        quantidade: Number(quantidade),
        data: data,
        motivo: motivo
    };

    console.log("Movimentação:", movimentacao);
    fetch("http://localhost:3000/movimentacoes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(movimentacao)
    })
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("Erro ao cadastrar movimentação");
            }

            alert("Movimentação cadastrada com sucesso!");
            formulario.reset();
            carregarMovimentacoes();
            carregarTabela();
        })
        .catch(function (erro) {
            console.error(erro);
            alert("Não foi possível cadastrar a movimentação.");
        });

    console.log("Produto:", produto);
    console.log("Tipo:", tipo);
    console.log("Quantidade:", quantidade);
    console.log("Data:", data);
    console.log("Motivo:", motivo);
});

async function carregarProdutos() {
    const resposta = await fetch("http://localhost:3000/produtos");
    const produtos = await resposta.json();

    const campoProduto = document.getElementById("produto");

    campoProduto.innerHTML = '<option value="">Selecione um produto</option>';

    produtos.forEach(function (produto) {
        const opcao = document.createElement("option");

        opcao.value = produto.id;
        opcao.textContent = produto.nome;

        campoProduto.appendChild(opcao);
    });
}

carregarProdutos();
async function carregarMovimentacoes() {
    const resposta = await fetch("http://localhost:3000/movimentacoes");
    const movimentacoes = await resposta.json();

    const campo = document.getElementById("movimentacaoId");

    campo.innerHTML = '<option value="">Selecione uma movimentação</option>';

    movimentacoes.forEach(function (movimentacao) {
        const opcao = document.createElement("option");

        opcao.value = movimentacao.id;
        opcao.textContent = "Movimentação " + movimentacao.id
            + " - " + movimentacao.tipo
            + " - Quantidade: " + movimentacao.quantidade;

        campo.appendChild(opcao);
    });
}

carregarMovimentacoes();

document.getElementById("movimentacaoId").addEventListener("change", async function () {

    const id = this.value;

    if (id === "") {
        return;
    }

    const resposta = await fetch("http://localhost:3000/movimentacoes/" + id);
    const movimentacao = await resposta.json();

    document.getElementById("produto").value = movimentacao.produtoId;
    document.getElementById("tipo").value = movimentacao.tipo;
    document.getElementById("quantidade").value = movimentacao.quantidade;
    document.getElementById("data").value = movimentacao.data;
    document.getElementById("motivo").value = movimentacao.motivo;

});

document.getElementById("alterar").addEventListener("click", async function () {

    const id = document.getElementById("movimentacaoId").value;

    if (id === "") {
        alert("Selecione uma movimentação para alterar!");
        return;
    }

    const movimentacao = {
        produtoId: document.getElementById("produto").value,
        tipo: document.getElementById("tipo").value,
        quantidade: Number(document.getElementById("quantidade").value),
        data: document.getElementById("data").value,
        motivo: document.getElementById("motivo").value
    };

    const resposta = await fetch("http://localhost:3000/movimentacoes/" + id, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(movimentacao)
    });

    if (resposta.ok) {
        alert("Movimentação alterada com sucesso!");
        await carregarMovimentacoes();
        await carregarTabela();
    } else {
        alert("Erro ao alterar movimentação!");
    }

});

document.getElementById("excluir").addEventListener("click", async function () {

    const id = document.getElementById("movimentacaoId").value;

    if (id === "") {
        alert("Selecione uma movimentação para excluir!");
        return;
    }

    const confirmar = confirm("Tem certeza que deseja excluir esta movimentação?");

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch("http://localhost:3000/movimentacoes/" + id, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            throw new Error("Erro ao excluir movimentação");
        }

        alert("Movimentação excluída com sucesso!");

        formulario.reset();
        await carregarMovimentacoes();
        await carregarTabela();

    } catch (erro) {
        console.error(erro);
        alert("Não foi possível excluir a movimentação.");
    }

});

async function carregarTabela() {
    const resposta = await fetch("http://localhost:3000/movimentacoes");
    const movimentacoes = await resposta.json();

    const respostaProdutos = await fetch("http://localhost:3000/produtos");
    const produtos = await respostaProdutos.json();

    const corpoTabela = document.getElementById("corpoTabela");

    corpoTabela.innerHTML = "";

    movimentacoes.forEach(function (movimentacao) {
        const produto = produtos.find(function (p) {
            return String(p.id) === String(movimentacao.produtoId);
        });

        const linha = document.createElement("tr");

        const valores = [
            produto ? produto.nome : "Produto não encontrado",
            movimentacao.tipo,
            movimentacao.quantidade,
            movimentacao.data,
            movimentacao.motivo
        ];

        valores.forEach(function (valor) {
            const coluna = document.createElement("td");
            coluna.textContent = valor;
            linha.appendChild(coluna);
        });

        corpoTabela.appendChild(linha);
    });
        const ordenacao = document.getElementById("ordenacao");

    if (ordenacao.value !== "") {
        ordenacao.dispatchEvent(new Event("change"));
    }

    document.getElementById("pesquisa").dispatchEvent(new Event("input"));
}

carregarTabela();

document.getElementById("pesquisa").addEventListener("input", function() {

    const texto = this.value.toLowerCase();

    const linhas = document.querySelectorAll("#corpoTabela tr");

    linhas.forEach(function(linha) {

        const conteudo = linha.textContent.toLowerCase();

        if (conteudo.includes(texto)) {
            linha.style.display = "";
        } else {
            linha.style.display = "none";
        }

    });

});

document.getElementById("ordenacao").addEventListener("change", function() {

    const ordem = this.value;

    const corpoTabela = document.getElementById("corpoTabela");

    const linhas = Array.from(corpoTabela.querySelectorAll("tr"));

    linhas.sort(function(a, b) {

        const quantidadeA = Number(a.cells[2].textContent);
        const quantidadeB = Number(b.cells[2].textContent);

        if (ordem === "crescente") {
            return quantidadeA - quantidadeB;
        }

        if (ordem === "decrescente") {
            return quantidadeB - quantidadeA;
        }

        return 0;
    });

    if (ordem === "") {
        carregarTabela();
        return;
    }

    linhas.forEach(function(linha) {
        corpoTabela.appendChild(linha);
    });

});