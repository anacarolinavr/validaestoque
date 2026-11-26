// Função que constrói e injeta o menu lateral
function renderizarMenuLateral() {
	const container = document.getElementById("menu-lateral-container");

	if (!container) return;

	const path = window.location.pathname;
	const publicIndex = path.indexOf('/public');
	const basePath = publicIndex !== -1 ? path.substring(0, publicIndex + 7) : '';

	function verificaAtivo(rotaBase) {
		if (path.indexOf(rotaBase) !== -1) {
			return "text-danger fw-bold";
		}
		return "";
	}

	container.innerHTML = `
        <!-- No celular o menu vira um painel que abre pelo botão do cabeçalho -->
        <aside class="sidebar offcanvas-md offcanvas-start" tabindex="-1" id="menuLateral" aria-labelledby="menuLateralTitulo">
            <div class="offcanvas-header border-bottom">
                <h2 class="offcanvas-title fs-4" id="menuLateralTitulo">Menu</h2>
                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" data-bs-target="#menuLateral" aria-label="Fechar menu"></button>
            </div>

            <div class="offcanvas-body flex-column p-0">
                <div class="sidebar-header d-none d-md-block">
                    <h2 class="sidebar-title">Menu</h2>
                </div>
            
                <nav class="sidebar-nav flex-column">
                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/produtos')}" 
                       href="${basePath}/modulos/produtos/index.html">
                        Produtos <i class="fa-solid fa-chevron-right"></i>
                    </a>
                
                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/lotes')}" 
                       href="${basePath}/modulos/lotes/index.html">
                        Lotes <i class="fa-solid fa-chevron-right"></i>
                    </a>
                
                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/categorias')}" 
                       href="${basePath}/modulos/categorias/index.html">
                        Categorias <i class="fa-solid fa-chevron-right"></i>
                    </a>

                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/movimentacoes')}"
                       href="${basePath}/modulos/movimentacoes/index.html">
                        Movimentações <i class="fa-solid fa-chevron-right"></i>
                    </a>
                
                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/fornecedores')}" 
                       href="${basePath}/modulos/fornecedores/index.html">
                        Fornecedores <i class="fa-solid fa-chevron-right"></i>
                    </a>
                
                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/promocoes')}" 
                       href="${basePath}/modulos/promocoes/index.html">
                        Promoções <i class="fa-solid fa-chevron-right"></i>
                    </a>

                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/vendasPerdidas')}" 
                       href="${basePath}/modulos/vendasPerdidas/index.html">
                        Vendas perdidas <i class="fa-solid fa-chevron-right"></i>
                    </a>
                
                    <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/relatorios')}" 
                       href="${basePath}/modulos/relatorios/index.html">
                        Relatórios <i class="fa-solid fa-chevron-right"></i>
                    </a>

                    <!-- Botão de Sair -->
                    <a class="nav-link d-flex justify-content-between align-items-center mt-5 text-secondary" 
                       href="#" id="btn-logout-menu">
                        Sair <i class="fa-solid fa-right-from-bracket"></i>
                    </a>
                </nav>

                <div class="sidebar-footer-box d-none d-md-block"></div>
            </div>
        </aside>
    `;

	document.getElementById("btn-logout-menu").addEventListener("click", function (event) {
		event.preventDefault();

		if (typeof logoutUser === 'function') {
			logoutUser();
		} else {
			sessionStorage.removeItem('usuarioCorrente');
			window.location.href = basePath + '/modulos/login/login.html';
		}
	});
}

renderizarMenuLateral();