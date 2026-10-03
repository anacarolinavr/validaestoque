const $ = id => document.getElementById(id);
const campos = ['nome', 'cod', 'barras', 'atual', 'min', 'cat', 'preco', 'margem', 'forn'];
let dados = [], sel = null;
try { dados = JSON.parse(localStorage.getItem('ve_produtos') || '[]') } catch (e) { }
function salvarLS() { try { localStorage.setItem('ve_produtos', JSON.stringify(dados)) } catch (e) { } }
function aviso(t) { const m = $('msg'); m.textContent = t; m.style.opacity = 1; setTimeout(() => m.style.opacity = 0, 2000) }
function ler() { const o = {}; campos.forEach(c => o[c] = $(c).value.trim()); return o }
function limpar() { campos.forEach(c => $(c).value = ''); sel = null; render() }
function render() {
    const q = $('busca').value.toLowerCase();
    $('lista').innerHTML = '';
    dados.filter(p => p.cat.toLowerCase().includes(q)).forEach(p => {
        const tr = document.createElement('tr'); if (p.id === sel) tr.className = 'sel';
        const baixo = +p.atual <= +p.min;
        [p.nome, p.cod, p.cat, p.atual, 'R$ ' + (+p.preco).toFixed(2).replace('.', ','), p.forn].forEach((v, i) => { const td = document.createElement('td'); td.textContent = v; if (i === 3 && baixo) td.className = 'low'; tr.appendChild(td) });
        tr.onclick = () => { sel = p.id; campos.forEach(c => $(c).value = p[c]); render() };
        $('lista').appendChild(tr)
    });
    $('cats').innerHTML = '';[...new Set(dados.map(p => p.cat))].forEach(c => { const o = document.createElement('option'); o.value = c; $('cats').appendChild(o) });
}
$('f').onsubmit = e => {
    e.preventDefault();
    const p = ler();
    if (dados.some(x => x.cod === p.cod && x.id !== sel)) { aviso('Código interno já existe'); return }
    if (sel) { aviso('Selecione "Atualizar" para alterar o produto selecionado'); return }
    p.id = Date.now(); dados.push(p); salvarLS(); aviso('Produto salvo'); limpar()
};
$('atualizar').onclick = () => {
    if (!sel) { aviso('Selecione um produto na lista'); return }
    if (!$('f').reportValidity()) return;
    const i = dados.findIndex(x => x.id === sel); dados[i] = { ...ler(), id: sel }; salvarLS(); aviso('Produto atualizado'); limpar()
};
$('excluir').onclick = () => {
    if (!sel) { aviso('Selecione um produto na lista'); return }
    if (!confirm('Excluir este produto?')) return;
    dados = dados.filter(x => x.id !== sel); salvarLS(); aviso('Produto excluído'); limpar()
};
$('novo').onclick = () => { limpar(); $('nome').focus() };
$('cancelar').onclick = limpar;
$('busca').oninput = render;
$('gerar').onclick = () => { $('cod').value = 'PRD-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
$('leitor').onclick = () => { const v = prompt('Digite ou escaneie o código de barras:'); if (v) $('barras').value = v.replace(/\D/g, '') };
$('barras').oninput = e => e.target.value = e.target.value.replace(/\D/g, '');
render();