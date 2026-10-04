const API_URL = 'http://localhost:3000';
const URL_LISTAGEM = 'index.html';

const $ = id => document.getElementById(id);

// Pega o ID da URL (ex: form.html?id=1)
const urlParams = new URLSearchParams(window.location.search);
const produtoId = urlParams.get('id');

let listaCategorias = [];
let listaFornecedores = [];

function aviso(mensagemTexto) {
    const elMsg = $('msg');
    if (elMsg) {
        elMsg.textContent = mensagemTexto;
        elMsg.style.opacity = '1';
        setTimeout(() => elMsg.style.opacity = '0', 2500);
    } else {
        alert(mensagemTexto);
    }
}

// Carrega Categorias e Fornecedores cadastrados no backend
async function carregarAuxiliares() {
    try {
        const [respCat, respForn] = await Promise.all([
            fetch(`${API_URL}/categorias`).catch(() => null),
            fetch(`${API_URL}/fornecedores`).catch(() => null)
        ]);

        if (respCat && respCat.ok) listaCategorias = await respCat.json();
        if (respForn && respForn.ok) listaFornecedores = await respForn.json();

        // Popula o datalist da categoria se existir
        const datalistCats = $('cats');
        if (datalistCats && listaCategorias.length > 0) {
            datalistCats.innerHTML = '';
            listaCategorias.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.nome || c.descricao || c.id;
                datalistCats.appendChild(opt);
            });
        }
    } catch (e) {
        console.warn('Erro ao carregar auxiliares:', e);
    }
}

// Coleta os valores garantindo compatibilidade com o produtos.js
function lerFormulario() {
    const textoCat = $('cat') ?$('cat').value.trim() : '';
    const textoForn = $('forn') ?$('forn').value.trim() : '';

    // Tenta relacionar pelo ID existente ou nome
    const catEncontrada = listaCategorias.find(c => 
        c.id == textoCat || (c.nome && c.nome.toLowerCase() === textoCat.toLowerCase())
    );

    const fornEncontrado = listaFornecedores.find(f => 
        f.id == textoForn || 
        (f.razaoSocial && f.razaoSocial.toLowerCase() === textoForn.toLowerCase()) ||
        (f.nome && f.nome.toLowerCase() === textoForn.toLowerCase())
    );

    return {
        nome: $('nome') ?$('nome').value.trim() : '',
        codigo: $('cod') ?$('cod').value.trim() : '',
        codigoBarras: $('barras') ?$('barras').value.trim() : '',
        estoqueAtual: $('atual') ? Number($('atual').value) : 0,
        estoqueMinimo: $('min') ? Number($('min').value) : 0,
        
        // Mapeia tanto para ID de relacionamento quanto texto puro
        categoriaId: catEncontrada ? catEncontrada.id : (Number(textoCat) || textoCat),
        categoria: textoCat,
        
        precoVenda: $('preco') ? parseFloat($('preco').value) : 0,
        margemLucro: $('margem') ? parseFloat($('margem').value) : 0,
        
        fornecedorId: fornEncontrado ? fornEncontrado.id : (Number(textoForn) || textoForn),
        fornecedor: textoForn
    };
}

// Preenche o formulário para edição
function preencherFormulario(produto) {
    if ($('nome'))$('nome').value = produto.nome || '';
    if ($('cod'))$('cod').value = produto.codigo || produto.cod || '';
    if ($('barras'))$('barras').value = produto.codigoBarras || produto.barras || '';
    if ($('atual'))$('atual').value = produto.estoqueAtual ?? produto.atual ?? '';
    if ($('min'))$('min').value = produto.estoqueMinimo ?? produto.min ?? '';
    
    // Recupera a Categoria
    if ($('cat')) {
        const cat = listaCategorias.find(c => c.id == produto.categoriaId);
        $('cat').value = cat ? (cat.nome || cat.descricao) : (produto.categoria || produto.categoriaId || '');
    }

    if ($('preco'))$('preco').value = produto.precoVenda ?? produto.preco ?? '';
    if ($('margem'))$('margem').value = produto.margemLucro ?? produto.margem ?? '';

    // Recupera o Fornecedor
    if ($('forn')) {
        const forn = listaFornecedores.find(f => f.id == produto.fornecedorId);
        $('forn').value = forn ? (forn.razaoSocial || forn.nome) : (produto.fornecedor || produto.fornecedorId || '');
    }
}

async function carregarProdutoParaEdicao() {
    if (!produtoId) return;

    try {
        const resposta = await fetch(`${API_URL}/produtos/${produtoId}`);
        if (!resposta.ok) throw new Error('Produto não encontrado');
        
        const produto = await resposta.json();
        preencherFormulario(produto);

        const titulo = document.querySelector('h1');
        if (titulo) titulo.textContent = 'Editar Produto';
    } catch (erro) {
        console.error('Erro ao carregar produto:', erro);
        aviso('Erro ao carregar dados do produto para edição.');
    }
}

document.addEventListener('DOMContentLoaded', async () => {

    await carregarAuxiliares();
    await carregarProdutoParaEdicao();

    // 1. CANCELAR
    const btnCancelar = $('cancelar');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = URL_LISTAGEM;
        });
    }

    // 2. SALVAR (CADASTRAR OU ATUALIZAR)
    const formCadastrar = $('f');
    if (formCadastrar) {
        formCadastrar.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const produto = lerFormulario();

            const url = produtoId ? `${API_URL}/produtos/${produtoId}` : `${API_URL}/produtos`;
            const metodo = produtoId ? 'PUT' : 'POST';

            try {
                const resposta = await fetch(url, {
                    method: metodo,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(produto)
                });

                if (resposta.ok) {
                    alert(produtoId ? 'Produto atualizado com sucesso!' : 'Produto salvo com sucesso!');
                    window.location.href = URL_LISTAGEM;
                } else {
                    aviso('Erro ao salvar produto no servidor.');
                }
            } catch (erro) {
                console.error('Erro de conexão:', erro);
                aviso('Não foi possível conectar ao servidor.');
            }
        });
    }

    // 3. AUXILIARES
    const btnGerar = $('gerar');
    if (btnGerar) {
        btnGerar.onclick = () => {
            if ($('cod')) {$('cod').value = 'PRD-' + Math.random().toString(36).slice(2, 8).toUpperCase();
            }
        };
    }

    const btnLeitor = $('leitor');
    if (btnLeitor) {
        btnLeitor.onclick = () => {
            const v = prompt('Digite ou escaneie o código de barras:');
            if (v && $('barras')) {$('barras').value = v.replace(/\D/g, '');
            }
        };
    }

    const inputBarras = $('barras');
    if (inputBarras) {
        inputBarras.oninput = (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        };
    }
});