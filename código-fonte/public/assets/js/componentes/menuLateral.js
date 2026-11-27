// Constrói o menu lateral compartilhado entre as páginas.
function renderizarMenuLateral() {
    const container = document.getElementById("menu-lateral-container");
    if (!container) return;

    const path = window.location.pathname;
    const publicIndex = path.indexOf('/public');
    const basePath = publicIndex !== -1 ? path.substring(0, publicIndex + 7) : '';

    function verificaAtivo(rotaBase) {
        return path.indexOf(rotaBase) !== -1 ? "text-danger fw-bold" : "";
    }
    const classePainel = path.endsWith('/index.html') && !path.includes('/modulos/') ? "text-danger fw-bold" : "";

    container.innerHTML = `
        <aside class="sidebar offcanvas-md offcanvas-start" tabindex="-1" id="menuLateral" aria-labelledby="menuLateralTitulo">
            <div class="offcanvas-header border-bottom">
                <h2 class="offcanvas-title fs-4" id="menuLateralTitulo">Menu</h2>
                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" data-bs-target="#menuLateral" aria-label="Fechar menu"></button>
            </div>

            <div class="offcanvas-body flex-column p-0">
                <div class="sidebar-header d-none d-md-block">
                    <h2 class="sidebar-title">Menu</h2>
                </div>

                <nav class="sidebar-nav flex-column" aria-label="Navegação principal">
                    <a class="nav-link d-flex align-items-center ${classePainel}" href="${basePath}/index.html">
                        <i class="bi bi-house-door-fill" aria-hidden="true"></i><span>Painel</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/produtos')}" href="${basePath}/modulos/produtos/index.html">
                        <i class="bi bi-box-seam" aria-hidden="true"></i><span>Produtos</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/lotes')}" href="${basePath}/modulos/lotes/index.html">
                        <i class="bi bi-layers" aria-hidden="true"></i><span>Lotes</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/categorias')}" href="${basePath}/modulos/categorias/index.html">
                        <i class="bi bi-tags" aria-hidden="true"></i><span>Categorias</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/movimentacoes')}" href="${basePath}/modulos/movimentacoes/index.html">
                        <i class="bi bi-arrow-left-right" aria-hidden="true"></i><span>Movimentações</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/fornecedores')}" href="${basePath}/modulos/fornecedores/index.html">
                        <i class="bi bi-truck" aria-hidden="true"></i><span>Fornecedores</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/promocoes')}" href="${basePath}/modulos/promocoes/index.html">
                        <i class="bi bi-percent" aria-hidden="true"></i><span>Promoções</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/vendasPerdidas')}" href="${basePath}/modulos/vendasPerdidas/index.html">
                        <i class="bi bi-cart-x" aria-hidden="true"></i><span>Vendas perdidas</span>
                    </a>
                    <a class="nav-link d-flex align-items-center ${verificaAtivo('/modulos/relatorios')}" href="${basePath}/modulos/relatorios/index.html">
                        <i class="bi bi-file-earmark-bar-graph" aria-hidden="true"></i><span>Relatórios</span>
                    </a>
                    <a class="nav-link d-flex align-items-center mt-auto" href="#" id="btn-logout-menu">
                        <i class="bi bi-box-arrow-right" aria-hidden="true"></i><span>Sair</span>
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
