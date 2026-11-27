// Confere o db.json. Uso: node scripts/verificar-db.js [caminho]

const fs = require("fs");
const path = require("path");

const caminho = path.resolve(process.argv[2] || path.join("db", "db.json"));

const COLECOES = ["usuarios", "categorias", "fornecedores", "produtos", "lotes", "movimentacoes", "promocoes", "vendasPerdidas"];

const REFERENCIAS = {
	produtoId: "produtos",
	loteId: "lotes",
	categoriaId: "categorias",
	usuarioId: "usuarios",
	fornecedorId: "fornecedores",
};

const OBRIGATORIOS = {
	usuarios: ["id", "nome", "email", "senha"],
	categorias: ["id", "nome", "descricao", "cor"],
	fornecedores: ["id", "razaoSocial", "cnpj", "telefone", "email", "categoriasFornecidas"],
	produtos: ["id", "nome", "codigo", "codigoBarras", "unidadeMedida", "estoqueMinimo", "categoriaId", "categoria", "precoVenda", "margemLucro", "fornecedorId", "fornecedor"],
	lotes: ["id", "produtoId", "fornecedorId", "numeroLote", "quantidade", "dataEntrada", "dataValidade"],
	// observacao é opcional
	movimentacoes: ["id", "produtoId", "loteId", "tipo", "motivo", "quantidade", "data", "responsavel"],
	promocoes: ["id", "produtoId", "loteId", "descricao", "precoOriginal", "desconto", "precoPromocional", "periodo", "cancelada"],
	vendasPerdidas: ["id", "nomeProduto", "quantidade", "valorEstimado", "data", "motivo", "status"],
};

const PROIBIDOS = {
	produtos: ["estoqueAtual", "precoCompra", "ativo"],
	promocoes: ["status", "produto", "lote", "preco"],
};

const TIPOS_MOV = ["entrada", "saida"];
const MOTIVOS_MOV = ["compra", "venda", "descarte_vencimento", "avaria", "consumo_interno"];
const STATUS_VENDA_PERDIDA = ["pendente", "pedido_efetuado"];
const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_COR = /^#[0-9a-fA-F]{6}$/;
const REGEX_CNPJ = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/;

const problemas = [];
function problema(texto) {
	problemas.push(texto);
}

function vazio(valor) {
	return valor === undefined || valor === null || valor === "";
}

function dataValida(valor) {
	if (typeof valor !== "string" || !REGEX_DATA.test(valor)) return false;
	const [a, m, d] = valor.split("-").map(Number);
	const data = new Date(Date.UTC(a, m - 1, d));
	return data.getUTCFullYear() === a && data.getUTCMonth() === m - 1 && data.getUTCDate() === d;
}

function numeroValido(valor) {
	return typeof valor === "number" && Number.isFinite(valor);
}

let db;
try {
	db = JSON.parse(fs.readFileSync(caminho, "utf8"));
} catch (erro) {
	console.error(`Não foi possível ler ${caminho}: ${erro.message}`);
	process.exit(1);
}

Object.keys(db).forEach((chave) => {
	if (!COLECOES.includes(chave)) problema(`Chave de topo inesperada: "${chave}"`);
});
COLECOES.forEach((colecao) => {
	if (!(colecao in db)) problema(`Coleção ausente: "${colecao}"`);
	else if (!Array.isArray(db[colecao])) problema(`Coleção "${colecao}" não é um array`);
});

function lista(colecao) {
	return Array.isArray(db[colecao]) ? db[colecao] : [];
}

const indice = {};
COLECOES.forEach((colecao) => {
	indice[colecao] = new Map();
	lista(colecao).forEach((registro) => {
		if (registro && !vazio(registro.id)) indice[colecao].set(String(registro.id), registro);
	});
});

function rotulo(colecao, registro, posicao) {
	return `${colecao}[${vazio(registro && registro.id) ? "#" + posicao : registro.id}]`;
}

COLECOES.forEach((colecao) => {
	const vistos = new Set();
	lista(colecao).forEach((registro, posicao) => {
		const r = rotulo(colecao, registro, posicao);
		if (!registro || typeof registro !== "object" || Array.isArray(registro)) {
			problema(`${r}: registro não é um objeto`);
			return;
		}

		if (vazio(registro.id)) problema(`${r}: sem id`);
		else if (typeof registro.id !== "string") problema(`${r}: id não é texto (${JSON.stringify(registro.id)})`);
		else if (vistos.has(registro.id)) problema(`${r}: id repetido na coleção`);
		else vistos.add(registro.id);

		Object.keys(registro).forEach((campo) => {
			if (!campo.endsWith("Id")) return;
			const valor = registro[campo];
			const destino = REFERENCIAS[campo];
			if (!destino) {
				problema(`${r}: campo "${campo}" termina em Id mas não tem coleção conhecida`);
				return;
			}
			if (vazio(valor)) {
				problema(`${r}: "${campo}" vazio ou null (o JSON Server apaga este registro no próximo DELETE; omita a chave)`);
				return;
			}
			if (typeof valor !== "string") problema(`${r}: "${campo}" não é texto (${JSON.stringify(valor)})`);
			if (!indice[destino].has(String(valor))) problema(`${r}: "${campo}" = ${JSON.stringify(valor)} não existe em ${destino}`);
		});

		(OBRIGATORIOS[colecao] || []).forEach((campo) => {
			if (vazio(registro[campo])) problema(`${r}: campo obrigatório "${campo}" ausente ou vazio`);
		});
		(PROIBIDOS[colecao] || []).forEach((campo) => {
			if (campo in registro) problema(`${r}: campo "${campo}" não deve existir`);
		});
	});
});

lista("categorias").forEach((c, i) => {
	if (!vazio(c.cor) && !REGEX_COR.test(c.cor)) problema(`${rotulo("categorias", c, i)}: cor "${c.cor}" não está no formato #rrggbb`);
});

lista("fornecedores").forEach((f, i) => {
	const r = rotulo("fornecedores", f, i);
	if (!vazio(f.cnpj) && !REGEX_CNPJ.test(f.cnpj)) problema(`${r}: CNPJ "${f.cnpj}" fora do formato 00.000.000/0000-00`);
	if (typeof f.ativo !== "boolean") problema(`${r}: campo "ativo" ausente ou não é true/false`);
	if (!Array.isArray(f.categoriasFornecidas)) {
		if (!vazio(f.categoriasFornecidas)) problema(`${r}: categoriasFornecidas não é um array`);
		return;
	}
	f.categoriasFornecidas.forEach((idCategoria) => {
		if (typeof idCategoria !== "string") problema(`${r}: categoriasFornecidas tem id que não é texto (${JSON.stringify(idCategoria)})`);
		if (!indice.categorias.has(String(idCategoria))) problema(`${r}: categoriasFornecidas tem categoria inexistente ${JSON.stringify(idCategoria)}`);
	});
});

const codigosBarras = new Map();
const codigos = new Map();
lista("produtos").forEach((p, i) => {
	const r = rotulo("produtos", p, i);
	if (!vazio(p.codigoBarras)) {
		const chave = String(p.codigoBarras);
		if (codigosBarras.has(chave)) problema(`${r}: codigoBarras ${chave} repetido (também em produtos[${codigosBarras.get(chave)}])`);
		else codigosBarras.set(chave, p.id);
	}
	if (!vazio(p.codigo)) {
		const chave = String(p.codigo);
		if (codigos.has(chave)) problema(`${r}: codigo ${chave} repetido (também em produtos[${codigos.get(chave)}])`);
		else codigos.set(chave, p.id);
	}
	["estoqueMinimo", "precoVenda", "margemLucro"].forEach((campo) => {
		if (!vazio(p[campo]) && !numeroValido(p[campo])) problema(`${r}: "${campo}" não é número`);
	});
	const categoria = indice.categorias.get(String(p.categoriaId));
	if (categoria && !vazio(p.categoria) && p.categoria !== categoria.nome) problema(`${r}: categoria "${p.categoria}" difere do nome da categoria ${p.categoriaId} ("${categoria.nome}")`);
	const fornecedor = indice.fornecedores.get(String(p.fornecedorId));
	if (fornecedor && !vazio(p.fornecedor) && p.fornecedor !== fornecedor.razaoSocial) problema(`${r}: fornecedor "${p.fornecedor}" difere da razão social do fornecedor ${p.fornecedorId} ("${fornecedor.razaoSocial}")`);
});

lista("lotes").forEach((l, i) => {
	const r = rotulo("lotes", l, i);
	if (!vazio(l.quantidade) && !numeroValido(l.quantidade)) problema(`${r}: quantidade não é número`);
	if (!vazio(l.dataEntrada) && !dataValida(l.dataEntrada)) problema(`${r}: dataEntrada "${l.dataEntrada}" inválida (use aaaa-mm-dd)`);
	if (!vazio(l.dataValidade) && !dataValida(l.dataValidade)) problema(`${r}: dataValidade "${l.dataValidade}" inválida (use aaaa-mm-dd)`);
	if (dataValida(l.dataEntrada) && dataValida(l.dataValidade) && l.dataValidade < l.dataEntrada) problema(`${r}: dataValidade ${l.dataValidade} anterior à dataEntrada ${l.dataEntrada}`);
});

lista("movimentacoes").forEach((m, i) => {
	const r = rotulo("movimentacoes", m, i);
	if (!TIPOS_MOV.includes(m.tipo)) problema(`${r}: tipo "${m.tipo}" inválido (${TIPOS_MOV.join(" | ")})`);
	if (!MOTIVOS_MOV.includes(m.motivo)) problema(`${r}: motivo "${m.motivo}" inválido (${MOTIVOS_MOV.join(" | ")})`);
	if (m.tipo === "entrada" && m.motivo !== "compra") problema(`${r}: entrada deve ter motivo "compra"`);
	if (m.tipo === "saida" && m.motivo === "compra") problema(`${r}: saída não pode ter motivo "compra"`);
	if (!vazio(m.quantidade) && (!numeroValido(m.quantidade) || m.quantidade <= 0)) problema(`${r}: quantidade deve ser número maior que zero`);
	if (!vazio(m.data) && !dataValida(m.data)) problema(`${r}: data "${m.data}" inválida (use aaaa-mm-dd)`);
	const lote = indice.lotes.get(String(m.loteId));
	if (lote && String(lote.produtoId) !== String(m.produtoId)) problema(`${r}: loteId ${m.loteId} é do produto ${lote.produtoId}, não do produto ${m.produtoId}`);
});

// O saldo do lote não pode ficar negativo em nenhum momento
lista("lotes").forEach((l, i) => {
	let saldo = Number(l.quantidade) || 0;
	const doLote = lista("movimentacoes")
		.filter((m) => !vazio(m.loteId) && String(m.loteId) === String(l.id))
		// Mesma ordem das telas: por data e, no mesmo dia, entradas antes das saídas
		.sort((a, b) => String(a.data).localeCompare(String(b.data)) || (a.tipo === "entrada" ? 0 : 1) - (b.tipo === "entrada" ? 0 : 1));
	for (const m of doLote) {
		const quantidade = Number(m.quantidade) || 0;
		if (m.tipo === "entrada") saldo += quantidade;
		else if (m.tipo === "saida") saldo -= quantidade;
		if (saldo < 0) {
			problema(`${rotulo("lotes", l, i)}: saldo fica negativo (${saldo}) na movimentação ${m.id} de ${m.data}`);
			break;
		}
	}
});

lista("promocoes").forEach((p, i) => {
	const r = rotulo("promocoes", p, i);
	const lote = indice.lotes.get(String(p.loteId));
	if (lote && String(lote.produtoId) !== String(p.produtoId)) problema(`${r}: loteId ${p.loteId} não é do produto ${p.produtoId}`);
	if (numeroValido(p.precoOriginal) && numeroValido(p.desconto) && numeroValido(p.precoPromocional)) {
		const esperado = Math.round(p.precoOriginal * (1 - p.desconto / 100) * 100) / 100;
		if (Math.abs(esperado - p.precoPromocional) > 0.01 + 1e-9) problema(`${r}: precoPromocional ${p.precoPromocional} não confere com precoOriginal ${p.precoOriginal} e desconto ${p.desconto}% (esperado ${esperado})`);
	} else {
		["precoOriginal", "desconto", "precoPromocional"].forEach((campo) => {
			if (!vazio(p[campo]) && !numeroValido(p[campo])) problema(`${r}: "${campo}" não é número`);
		});
	}
	if (numeroValido(p.desconto) && (p.desconto <= 0 || p.desconto >= 100)) problema(`${r}: desconto ${p.desconto} fora do intervalo (0, 100)`);
	if ("cancelada" in p && typeof p.cancelada !== "boolean") problema(`${r}: "cancelada" deve ser true ou false`);
	if (p.periodo && typeof p.periodo === "object") {
		if (!dataValida(p.periodo.inicio)) problema(`${r}: periodo.inicio inválido`);
		if (!dataValida(p.periodo.fim)) problema(`${r}: periodo.fim inválido`);
		if (dataValida(p.periodo.inicio) && dataValida(p.periodo.fim) && p.periodo.fim < p.periodo.inicio) problema(`${r}: periodo.fim antes de periodo.inicio`);
	} else if (!vazio(p.periodo)) {
		problema(`${r}: periodo deve ser um objeto { inicio, fim }`);
	}
});

lista("vendasPerdidas").forEach((v, i) => {
	const r = rotulo("vendasPerdidas", v, i);
	if (!STATUS_VENDA_PERDIDA.includes(v.status)) problema(`${r}: status "${v.status}" inválido (${STATUS_VENDA_PERDIDA.join(" | ")})`);
	if (!vazio(v.data) && !dataValida(v.data)) problema(`${r}: data "${v.data}" inválida (use aaaa-mm-dd)`);
	["quantidade", "valorEstimado"].forEach((campo) => {
		if (!vazio(v[campo]) && !numeroValido(v[campo])) problema(`${r}: "${campo}" não é número`);
	});
	if (!vazio(v.produtoId)) {
		const produto = indice.produtos.get(String(v.produtoId));
		if (produto && v.nomeProduto !== produto.nome) problema(`${r}: nomeProduto "${v.nomeProduto}" difere do nome do produto ${v.produtoId} ("${produto.nome}")`);
	}
});

if (problemas.length === 0) {
	console.log("OK");
	process.exit(0);
}
console.log(`${problemas.length} problema(s) em ${caminho}:`);
problemas.forEach((texto) => console.log("- " + texto));
process.exit(1);
