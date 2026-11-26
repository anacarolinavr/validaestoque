// Trabalho Interdisciplinar 1 - Aplicações Web
//
// Esse módulo realiza o registro de novos usuários e login para aplicações com
// backend baseado em API REST provida pelo JSONServer
// Os dados de usuário estão localizados no arquivo db.json que acompanha este projeto.
//
// Autor: Rommel Vieira Carneiro (rommelcarneiro@gmail.com)
// Data: 09/09/2024
//
// Código LoginApp


// Página inicial de Login
function getBasePath() {
    const path = window.location.pathname;
    const publicIndex = path.indexOf('/public');

    // Se a pasta '/public' existir na URL (independentemente de acentos antes), cortamos a string exatamente aí
    if (publicIndex !== -1) {
        return path.substring(0, publicIndex + 7);
    }

    // Se abriste o Live Server diretamente dentro da pasta 'public', a raiz já é o lugar certo
    return '';
}

const BASE_PATH = getBasePath();
const LOGIN_URL = BASE_PATH + "/modulos/login/login.html";
let RETURN_URL = BASE_PATH + "/index.html";

// Objeto para o banco de dados de usuários baseado em JSON
var db_usuarios = [];

// Objeto para o usuário corrente
var usuarioCorrente = {};

// Inicializa a aplicação de Login
function initLoginApp() {
    let pagina = window.location.pathname;
    if (pagina != LOGIN_URL) {
        // CONFIGURA A URLS DE RETORNO COMO A PÁGINA ATUAL
        sessionStorage.setItem('returnURL', pagina);
        RETURN_URL = pagina;

        // INICIALIZA USUARIOCORRENTE A PARTIR DE DADOS NO SESSION STORAGE, CASO EXISTA
        let usuarioCorrenteJSON = sessionStorage.getItem('usuarioCorrente');
        if (usuarioCorrenteJSON) {
            usuarioCorrente = JSON.parse(usuarioCorrenteJSON);
        } else {
            window.location.href = LOGIN_URL;
        }

        // REGISTRA LISTENER PARA O EVENTO DE CARREGAMENTO DA PÁGINA PARA ATUALIZAR INFORMAÇÕES DO USUÁRIO
        document.addEventListener('DOMContentLoaded', function () {
            showUserInfo('userInfo');
        });
    }
    else {
        // VERIFICA SE A URL DE RETORNO ESTÁ DEFINIDA NO SESSION STORAGE, CASO CONTRARIO USA A PÁGINA INICIAL
        let returnURL = sessionStorage.getItem('returnURL');
        RETURN_URL = returnURL || RETURN_URL

        // INICIALIZA BANCO DE DADOS DE USUÁRIOS
        carregarUsuarios(function () {
            console.log('Usuários carregados...');
        }, function () {
            let elemMensagem = document.getElementById('mensagem-login');
            if (elemMensagem) {
                elemMensagem.textContent = 'Não foi possível conectar ao servidor. Verifique se o JSON Server está rodando e tente novamente.';
                elemMensagem.className = 'alert alert-danger mt-3';
            }
        });
    }
};


// Se a API falhar, db_usuarios fica vazio e ninguém consegue logar
function carregarUsuarios(callback, aoFalhar) {
    let urlUsuarios = (typeof API_BASE !== "undefined" ? API_BASE : "http://localhost:3000") + "/usuarios";
    fetch(urlUsuarios)
        .then(response => {
            if (!response.ok) throw new Error("Erro na resposta do servidor: " + response.status);
            return response.json();
        })
        .then(data => {
            db_usuarios = data;
            if (typeof callback === 'function') callback();
        })
        .catch(error => {
            console.error('Erro ao carregar usuários da API:', error);
            db_usuarios = [];
            if (typeof aoFalhar === 'function') aoFalhar(error);
        });
}

// Verifica se o login do usuário está ok e, se positivo, direciona para a página inicial
function loginUser(login, senha) {

    // Verifica todos os itens do banco de dados de usuarios
    // para localizar o usuário informado no formulario de login
    for (var i = 0; i < db_usuarios.length; i++) {
        var usuario = db_usuarios[i];

        // Se encontrou login, carrega usuário corrente e salva no Session Storage
        if (login === usuario.email && senha === usuario.senha) {
            usuarioCorrente.id = usuario.id;
            usuarioCorrente.login = usuario.login || usuario.email;
            usuarioCorrente.email = usuario.email;
            usuarioCorrente.nome = usuario.nome;

            // Salva os dados do usuário corrente no Session Storage, mas antes converte para string
            sessionStorage.setItem('usuarioCorrente', JSON.stringify(usuarioCorrente));

            // Retorna true para usuário encontrado
            return true;
        }
    }

    // Se chegou até aqui é por que não encontrou o usuário e retorna falso
    return false;
}

// Apaga os dados do usuário corrente no sessionStorage
function logoutUser() {
    sessionStorage.removeItem('usuarioCorrente');
    window.location = LOGIN_URL;
}

function addUser(nome, login, senha, email) {

    // Cria um objeto de usuario para o novo usuario
    let usuario = { "login": login, "senha": senha, "nome": nome, "email": email };
    let urlUsuarios = (typeof API_BASE !== "undefined" ? API_BASE : "http://localhost:3000") + "/usuarios";

    // Envia dados do novo usuário para ser inserido no JSON Server
    return fetch(urlUsuarios, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(usuario),
    })
        .then(response => {
            if (!response.ok) throw new Error("Erro na resposta do servidor: " + response.status);
            return response.json();
        })
        .then(data => {
            // Adiciona o novo usuário na variável db_usuarios em memória
            db_usuarios.push(data);
            return data;
        });
}

function showUserInfo(element) {
    var elemUser = document.getElementById(element);
    if (elemUser) {
        elemUser.textContent = (usuarioCorrente.nome || '') + ' (' + (usuarioCorrente.login || '') + ') ';
        var linkSair = document.createElement('a');
        linkSair.href = '#';
        linkSair.title = 'Sair';
        linkSair.textContent = '❌';
        linkSair.addEventListener('click', function (event) {
            event.preventDefault();
            logoutUser();
        });
        elemUser.appendChild(linkSair);
    }
}

// Inicializa as estruturas utilizadas pelo LoginApp
initLoginApp();
