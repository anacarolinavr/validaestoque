// Funções usadas em várias telas

function escaparHtml(texto) {
	if (texto === null || texto === undefined) return "";
	return String(texto)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function formatarData(iso) {
	if (!iso) return "-";
	const partes = String(iso).slice(0, 10).split("-");
	if (partes.length !== 3) return "-";
	return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// Data local: toISOString daria a data em UTC
function hojeISO() {
	const agora = new Date();
	const ano = agora.getFullYear();
	const mes = String(agora.getMonth() + 1).padStart(2, "0");
	const dia = String(agora.getDate()).padStart(2, "0");
	return ano + "-" + mes + "-" + dia;
}

function diasAte(dataISO, referenciaISO = hojeISO()) {
	function paraUTC(iso) {
		const partes = String(iso).slice(0, 10).split("-").map(Number);
		return Date.UTC(partes[0], partes[1] - 1, partes[2]);
	}
	return Math.round((paraUTC(dataISO) - paraUTC(referenciaISO)) / 86400000);
}

function formatarMoeda(valor) {
	return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(valor) || 0);
}
