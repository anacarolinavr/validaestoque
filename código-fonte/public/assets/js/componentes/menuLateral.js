// Função que constrói e injeta o menu lateral
function renderizarMenuLateral() {
    const container = document.getElementById("menu-lateral-container");
    
    // Se a página não tiver a div do menu, a função para por aqui
    if (!container) return;

    // Lógica para descobrir a pasta raiz do projeto
    const path = window.location.pathname;
    const publicIndex = path.indexOf('/public');
    const basePath = publicIndex !== -1 ? path.substring(0, publicIndex + 7) : '';

    // Função que verifica se a URL atual contém a palavra da página
    function verificaAtivo(rotaBase) {
        if (path.indexOf(rotaBase) !== -1) {
            return "text-danger fw-bold"; // Aplica a classe de cor vermelha e negrito
        }
        return "";
    }

    // Injeta o HTML no container
    container.innerHTML = `
        <aside class="sidebar">
            <div class="sidebar-header">
                <h2 class="sidebar-title">Menu</h2>
            </div>
            
            <nav class="sidebar-nav flex-column">
                <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/produtos')}" 
                   href="${basePath}/modulos/produtos/index.html">
                    Produtos <span>&#8963;</span>
                </a>
                
                <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/lotes')}" 
                   href="#">
                    Lotes <span>&#8964;</span>
                </a>
                
                <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/categorias')}" 
                   href="#">
                    Categorias <span>&#8964;</span>
                </a>
                
                <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/fornecedores')}" 
                   href="#">
                    Fornecedores <span>&#8964;</span>
                </a>
                
                <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/promocoes')}" 
                   href="#">
                    Promoções <span>&#8964;</span>
                </a>
                
                <a class="nav-link d-flex justify-content-between align-items-center ${verificaAtivo('/modulos/relatorios')}" 
                   href="#">
                    Relatórios <span>&#8963;</span>
                </a>

                <!-- Botão de Sair fixo no final -->
                <a class="nav-link d-flex justify-content-between align-items-center mt-5 text-secondary" 
                   href="#" id="btn-logout-menu">
                    Sair <span>&#10006;</span>
                </a>
            </nav>

            <div class="sidebar-footer-box"></div>
        </aside>
    `;

    // Lógica do botão de logout
    document.getElementById("btn-logout-menu").addEventListener("click", function (event) {
        event.preventDefault(); // Evita que a página recarregue ao clicar no link "#"
        
        // Se o arquivo login.js estiver importado na página, usa a função original
        if (typeof logoutUser === 'function') {
            logoutUser();
        } else {
            // Se não estiver, faz o básico: limpa a sessão e manda pro login
            sessionStorage.removeItem('usuarioCorrente');
            window.location.href = basePath + '/modulos/login/login.html';
        }
    });
}

// Executa a função assim que o script é carregado
renderizarMenuLateral();