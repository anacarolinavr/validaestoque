const formLote = document.getElementById("form-lote");

const campoProduto = document.getElementById("produto");
const campoFornecedor = document.getElementById("fornecedor");
const campoNumeroLote = document.getElementById("numeroLote");
const campoQuantidade = document.getElementById("quantidade");
const campoDataValidade = document.getElementById("dataValidade");

const btnCancelar = document.getElementById("btn-cancelar");
const btnCadastrar = document.getElementById("btn-cadastrar");


// Pega o ID da URL
// Exemplo: form.html?id=1
const parametros = new URLSearchParams(window.location.search);
const idLote = parametros.get("id");


// 1. Carregar produtos e fornecedores

function carregarDados() {

    Promise.all([
        fetch("/produtos").then(resposta => resposta.json()),
        fetch("/fornecedores").then(resposta => resposta.json())
    ])
    .then(dados => {

        const produtos = dados[0];
        const fornecedores = dados[1];


        // 3. adicona os produtos

        produtos.forEach(produto => {

            const opcao = document.createElement("option");

            opcao.value = produto.id;
            opcao.textContent = produto.nome;

            campoProduto.appendChild(opcao);

        });


        // 4. adiciona os fornecedores

        fornecedores.forEach(fornecedor => {

            const opcao = document.createElement("option");

            opcao.value = fornecedor.id;
            opcao.textContent = fornecedor.razaoSocial;

            campoFornecedor.appendChild(opcao);

        });


        if (idLote) {
            carregarLote();
        }

    })
    .catch(erro => {

        console.log("Erro ao carregar dados:", erro);

        alert("Erro ao carregar produtos ou fornecedores.");

    });

}

// 5. carrega o lotes

function carregarLote() {

    fetch(`/lotes/${idLote}`)
        .then(resposta => {

            if (!resposta.ok) {
                throw new Error("Erro ao buscar lote");
            }

            return resposta.json();

        })
        .then(lote => {

            campoProduto.value = lote.produtoId;

            campoFornecedor.value = lote.fornecedorId;

            campoNumeroLote.value = lote.numeroLote;

            campoQuantidade.value = lote.quantidade;

            campoDataValidade.value = lote.dataValidade;

        })
        .catch(erro => {

            console.log("Erro ao carregar lote:", erro);

            alert("Não foi possível carregar o lote.");

        });

}


// 6. Salva as alteraçoes

formLote.addEventListener("submit", function(evento) {

    evento.preventDefault();


    const lote = {

        produtoId: Number(campoProduto.value),

        fornecedorId: Number(campoFornecedor.value),

        numeroLote: campoNumeroLote.value,

        quantidade: Number(campoQuantidade.value),

        dataEntrada: new Date()
            .toISOString()
            .split("T")[0],

        dataValidade: campoDataValidade.value

    };


    // 7. editar lotes
    

    if (idLote) {

        fetch(`/lotes/${idLote}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(lote)

        })
        .then(resposta => {

            if (!resposta.ok) {
                throw new Error("Erro ao atualizar lote");
            }

            alert("Lote atualizado com sucesso!");

            window.location.href = "index.html";

        })
        .catch(erro => {

            console.log("Erro:", erro);

            alert("Não foi possível atualizar o lote.");

        });

    }


  
    // 8. cadastrar novo lote


    else {

        fetch("/lotes", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(lote)

        })
        .then(resposta => {

            if (!resposta.ok) {
                throw new Error("Erro ao cadastrar lote");
            }

            alert("Lote cadastrado com sucesso!");

            window.location.href = "index.html";

        })
        .catch(erro => {

            console.log("Erro:", erro);

            alert("Não foi possível cadastrar o lote.");

        });

    }

});



// 9. Cancelar


btnCancelar.addEventListener("click", function() {

    window.location.href = "index.html";

});



// 10. Cada


if (btnCadastrar) {

    btnCadastrar.addEventListener("click", function() {

        window.location.href = "form.html";

    });

}


// ========================================
// INICIAR
// ========================================

carregarDados();