
// Elementos dos formulários
const formCadastro = document.getElementById('form-cadastro');
const formLogin = document.getElementById('form-login');
const mensagem = document.getElementById('mensagem');

// Exibir mensagens ao usuário
function exibirMensagem(texto, tipo) {

    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;

}

// Enviar dados para a API
async function enviarDados(url, dados) {

    const resposta = await fetch(url, {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem);
    }

    return resultado;
}

// Cadastro
if (formCadastro) {

    formCadastro.addEventListener('submit', async evento => {

        evento.preventDefault();

        const senha = document.getElementById('senha').value;

        const confirmarSenha = document
            .getElementById('confirmar-senha').value;

        if (senha !== confirmarSenha) {

            exibirMensagem(
                'As senhas informadas não coincidem.',
                'erro'
            );

            return;
        }

        const dados = {
            nome: document.getElementById('nome').value,
            email: document.getElementById('email').value,
            telefone: document.getElementById('telefone').value,
            cidade: document.getElementById('cidade').value,
            estado: document.getElementById('estado').value,
            senha: senha
        };

        const botao = formCadastro.querySelector(
            'button[type="submit"]'
        );

        botao.disabled = true;

        try {

            const resultado = await enviarDados(
                '/api/usuarios/cadastro',
                dados
            );

            exibirMensagem(resultado.mensagem, 'sucesso');

            formCadastro.reset();

            setTimeout(() => {

            const retorno = sessionStorage.getItem('retornoLogin');

            sessionStorage.removeItem('retornoLogin');

            // Permitir somente destinos internos autorizados
            const destinoValido = retorno && (
                /^detalhes\.html\?id=\d+$/.test(retorno) ||
                retorno === 'publicar.html' ||
                retorno === 'minhas-doacoes.html'
            );

            window.location.href =
                destinoValido ? retorno : 'index.html';

              }, 1000);

        } catch (erro) {

            exibirMensagem(
                erro.message || 'Erro ao realizar cadastro.',
                'erro'
            );

            botao.disabled = false;
        }

    });
}

// Login
if (formLogin) {

    formLogin.addEventListener('submit', async evento => {

        evento.preventDefault();

        const dados = {
            email: document.getElementById('email').value,
            senha: document.getElementById('senha').value
        };

        const botao = formLogin.querySelector(
            'button[type="submit"]'
        );

        botao.disabled = true;

        try {

            const resultado = await enviarDados(
                '/api/usuarios/login',
                dados
            );

            // Armazenar sessão na aba atual
            sessionStorage.setItem(
                'token',
                resultado.token
            );

            sessionStorage.setItem(
                'usuario',
                JSON.stringify(resultado.usuario)
            );

            exibirMensagem(resultado.mensagem, 'sucesso');

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);

        } catch (erro) {

            exibirMensagem(
                erro.message || 'Erro ao realizar login.',
                'erro'
            );

            botao.disabled = false;
        }

    });
}
