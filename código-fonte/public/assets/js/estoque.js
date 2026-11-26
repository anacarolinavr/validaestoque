// Regras de estoque usadas em várias telas (depende de utils.js)

function saldoDoLote(lote, movimentacoes) {
	let saldo = Number(lote.quantidade) || 0;
	(movimentacoes || []).forEach(function (mov) {
		if (mov.loteId === undefined || mov.loteId === null || mov.loteId === "") return;
		if (String(mov.loteId) !== String(lote.id)) return;
		const quantidade = Number(mov.quantidade) || 0;
		if (mov.tipo === "entrada") saldo += quantidade;
		else if (mov.tipo === "saida") saldo -= quantidade;
	});
	return saldo;
}

function estoqueDoProduto(produtoId, lotes, movimentacoes) {
	return (lotes || [])
		.filter(function (lote) { return String(lote.produtoId) === String(produtoId); })
		.reduce(function (total, lote) { return total + saldoDoLote(lote, movimentacoes); }, 0);
}

function statusValidade(dataValidadeISO, referenciaISO = hojeISO()) {
	const dias = diasAte(dataValidadeISO, referenciaISO);
	let codigo = "seguro";
	if (dias < 0) codigo = "vencido";
	else if (dias <= 7) codigo = "critico";
	else if (dias <= 30) codigo = "atencao";
	return { codigo: codigo, dias: dias };
}

function statusPromocao(promocao, saldoLote, dataValidadeLote, referenciaISO = hojeISO()) {
	if (promocao.cancelada === true) return "Cancelada";
	const periodo = promocao.periodo || {};
	const fimPassou = periodo.fim ? diasAte(periodo.fim, referenciaISO) < 0 : false;
	const loteVencido = dataValidadeLote ? diasAte(dataValidadeLote, referenciaISO) < 0 : false;
	if (fimPassou || Number(saldoLote) <= 0 || loteVencido) return "Encerrada";
	if (periodo.inicio && diasAte(periodo.inicio, referenciaISO) > 0) return "Agendada";
	return "Ativa";
}
