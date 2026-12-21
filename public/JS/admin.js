
const tokenAdmin = sessionStorage.getItem('token');

const painel = document.getElementById('painel-admin');

const acesso = document.getElementById('acesso-admin');

const mensagemAcesso = document.getElementById(
    'mensagem-acesso'
);

const listaPublicacoes = document.getElementById(
    'lista-publicacoes'
);

const filtroPublicacao = document.getElementById(
    'filtro-publicacao'
);

// Criar elementos HTML
function criarElemento(tag, classe, texto) {

    const elemento = document.createElement(tag);

    if (classe) {
        elemento.className = classe;
    }

    if (texto !== undefined) {
        elemento.textContent = texto;
    }

    return elemento;
}

// Exibir mensagens
function exibirMensagem(texto, tipo) {

    const mensagem = document.getElementById(
        'mensagem-admin'
    );

    mensagem.textContent = texto;

    mensagem.className = `mensagem ${tipo}`;
}

// Encerrar sessão
function sairAdmin() {

    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');

    window.location.href = 'login.html';
}

// Comunicação protegida com a API
async function requisicaoAdmin(url, opcoes = {}) {

    const resposta = await fetch(url, {

        ...opcoes,

        cache: 'no-store',

        headers: {

            ...opcoes.headers,

            Authorization: `Bearer ${tokenAdmin}`
        }
    });

    if (resposta.status === 401) {

        sairAdmin();

        throw new Error('Sessão inválida ou expirada.');
    }

    if (resposta.status === 403) {

        painel.hidden = true;
        acesso.hidden = false;

        mensagemAcesso.textContent =
            'Acesso restrito aos administradores.';

        throw new Error('Acesso administrativo negado.');
    }

    if (!resposta.ok) {

        const erro = await resposta.json().catch(
            () => ({})
        );

        throw new Error(
            erro.mensagem || 'Erro na requisição.'
        );
    }

    return resposta;
}


// Carregar indicadores reais do MySQL
async function carregarDashboard() {

    const resposta = await requisicaoAdmin(
        '/api/admin/dashboard'
    );

    const dados = await resposta.json();

    const indicadores = {

        'total-usuarios': dados.total_usuarios,

        'total-doacoes': dados.total_doacoes,

        'total-pendentes': dados.pendentes,

        'total-aprovadas': dados.aprovadas,

        'total-rejeitadas': dados.rejeitadas,

        'total-doadas': dados.doadas,

        'total-adotadas': dados.adotadas
    };

    Object.entries(indicadores).forEach(
        ([id, valor]) => {

            document.getElementById(id).textContent =
                valor;
        }
    );
}


let consultaPublicacoes = 0;

// Consultar publicações administrativas
async function carregarPublicacoes() {

    const consultaAtual = ++consultaPublicacoes;

    listaPublicacoes.textContent =
        'Carregando publicações...';

    try {

        const status = filtroPublicacao.value;

        const resposta = await requisicaoAdmin(

            `/api/admin/publicacoes?status=${encodeURIComponent(status)}`

        );

        const publicacoes = await resposta.json();

        if (consultaAtual !== consultaPublicacoes) {
            return;
        }

        listaPublicacoes.replaceChildren();

        if (publicacoes.length === 0) {

            listaPublicacoes.textContent =
                'Nenhuma publicação encontrada.';

            return;
        }

        publicacoes.forEach(publicacao => {

            listaPublicacoes.appendChild(
                criarCardPublicacao(publicacao)
            );
        });

    } catch (erro) {

        if (consultaAtual === consultaPublicacoes) {

            listaPublicacoes.textContent =
                erro.message;
        }
    }
}



// Criar card administrativo
function criarCardPublicacao(publicacao) {

    const card = criarElemento(
        'article',
        'admin-publicacao-card'
    );

    const etiqueta = criarElemento(

        'span',

        `status-publicacao ${publicacao.status_publicacao.toLowerCase()}`,

        publicacao.status_publicacao
    );

    const titulo = criarElemento(
        'h3',
        '',
        publicacao.titulo
    );

    const identificador = criarElemento(
        'p',
        '',
        `Publicação #${publicacao.id_doacao}`
    );

    const categoria = criarElemento(
        'p',
        '',
        `Categoria: ${publicacao.categoria}`
    );

    const doador = criarElemento(
        'p',
        '',
        `Doador: ${publicacao.doador}`
    );

    const localizacao = criarElemento(

        'p',

        'localizacao',

        `📍 ${publicacao.bairro}, ${publicacao.cidade} - ${publicacao.estado}`
    );

    const disponibilidade = criarElemento(
        'p',
        '',
        `Disponibilidade: ${publicacao.status_doacao}`
    );

    const descricao = criarElemento(
        'p',
        '',
        publicacao.descricao
    );

    const galeria = criarElemento(
        'div',
        'admin-galeria'
    );

    const botaoImagens = criarElemento(
        'button',
        'botao-secundario',
        'Visualizar fotografias'
    );

    botaoImagens.type = 'button';

    botaoImagens.addEventListener('click', () => {

        carregarImagens(
            publicacao.id_doacao,
            galeria,
            botaoImagens
        );
    });

    const acoes = criarElemento(
        'div',
        'admin-acoes'
    );

    const aprovar = criarElemento(
        'button',
        'admin-aprovar',
        'Aprovar'
    );

    const rejeitar = criarElemento(
        'button',
        'admin-rejeitar',
        'Rejeitar'
    );

    aprovar.type = 'button';
    rejeitar.type = 'button';

    aprovar.disabled =
        publicacao.status_publicacao === 'APROVADA';

    rejeitar.disabled =
        publicacao.status_publicacao === 'REJEITADA';

    aprovar.addEventListener('click', () => {

        moderarPublicacao(
            publicacao.id_doacao,
            'APROVADA',
            acoes
        );
    });

    rejeitar.addEventListener('click', () => {

        moderarPublicacao(
            publicacao.id_doacao,
            'REJEITADA',
            acoes
        );
    });

    acoes.append(aprovar, rejeitar);

    card.append(

        etiqueta,
        titulo,
        identificador,
        categoria,
        doador,
        localizacao,
        disponibilidade,
        descricao,
        botaoImagens,
        galeria,
        acoes

    );

    return card;
}



// Consultar fotografias da publicação
async function carregarImagens(id, galeria, botao) {

    botao.disabled = true;

    galeria.textContent = 'Carregando fotografias...';

    try {

        const resposta = await requisicaoAdmin(
            `/api/admin/publicacoes/${id}/imagens`
        );

        const imagens = await resposta.json();

        galeria.replaceChildren();

        if (imagens.length === 0) {

            galeria.textContent =
                'Esta publicação não possui fotografias.';

            return;
        }

        for (const item of imagens) {

            const caminho = item.url_imagem;

            const imagem = criarElemento('img');

            imagem.alt = 'Fotografia da publicação';

            imagem.addEventListener('error', () => {

                imagem.replaceWith(

                    criarElemento(
                        'p',
                        '',
                        'Fotografia indisponível.'
                    )
                );
            });

            if (
                /^uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/i
                    .test(caminho)
            ) {

                const arquivo = caminho.split('/').pop();

                try {

                    const respostaImagem =
                        await requisicaoAdmin(

                            `/api/admin/imagens/${encodeURIComponent(arquivo)}`

                        );

                    const blob = await respostaImagem.blob();

                    const url = URL.createObjectURL(blob);

                    imagem.addEventListener('load', () => {

                        URL.revokeObjectURL(url);
                    });

                    imagem.addEventListener('error', () => {

                        URL.revokeObjectURL(url);
                    });

                    imagem.src = url;

                } catch (erro) {

                    galeria.appendChild(

                        criarElemento(
                            'p',
                            '',
                            'Não foi possível carregar uma fotografia.'
                        )
                    );

                    continue;
                }

            } else if (

                /^imagens\/[\w./-]+$/i.test(caminho) &&
                !caminho.includes('..')

            ) {

                imagem.src = '/' + caminho;

            } else {

                continue;
            }

            galeria.appendChild(imagem);
        }

    } catch (erro) {

        galeria.textContent = erro.message;

    } finally {

        botao.disabled = false;
    }
}



// Moderar uma publicação
async function moderarPublicacao(id, status, acoes) {

    const acao =
        status === 'APROVADA'
            ? 'aprovar'
            : 'rejeitar';

    const confirmado = window.confirm(

        `Deseja realmente ${acao} esta publicação?`

    );

    if (!confirmado) {
        return;
    }

    const botoes = Array.from(
        acoes.querySelectorAll('button')
    );

    const estadosAnteriores = botoes.map(
        botao => botao.disabled
    );

    botoes.forEach(botao => {
        botao.disabled = true;
    });

    try {

        const resposta = await requisicaoAdmin(

            `/api/admin/publicacoes/${id}/status`,

            {
                method: 'PATCH',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    status_publicacao: status
                })
            }
        );

        const resultado = await resposta.json();

        exibirMensagem(
            resultado.mensagem,
            'sucesso'
        );

        await Promise.all([

            carregarPublicacoes(),

            carregarDashboard()

        ]);

    } catch (erro) {

        exibirMensagem(erro.message, 'erro');

        botoes.forEach((botao, indice) => {

            botao.disabled = estadosAnteriores[indice];
        });
    }
}



// Carregar usuários cadastrados
async function carregarUsuarios() {

    const tabela = document.getElementById(
        'lista-usuarios'
    );

    tabela.replaceChildren();

    try {

        const resposta = await requisicaoAdmin(
            '/api/admin/usuarios'
        );

        const usuarios = await resposta.json();

        usuarios.forEach(usuario => {

            const linha = document.createElement('tr');

            const data = new Date(
                usuario.data_cadastro
            ).toLocaleDateString('pt-BR');

            const valores = [

                usuario.id_usuario,

                usuario.nome,

                usuario.email,

                `${usuario.cidade} - ${usuario.estado}`,

                usuario.tipo_usuario,

                data
            ];

            valores.forEach(valor => {

                const coluna = criarElemento(
                    'td',
                    '',
                    valor
                );

                linha.appendChild(coluna);
            });

            tabela.appendChild(linha);
        });

    } catch (erro) {

        exibirMensagem(erro.message, 'erro');
    }
}


// Alternar seções administrativas
async function mostrarSecao(secao) {

    const secoes = [
        'dashboard',
        'publicacoes',
        'usuarios'
    ];

    if (!secoes.includes(secao)) {
        return;
    }

    secoes.forEach(item => {

        document.getElementById(
            `secao-${item}`
        ).hidden = item !== secao;
    });

    document.querySelectorAll(
        '.admin-menu button[data-secao]'
    ).forEach(botao => {

        botao.classList.toggle(

            'ativo',

            botao.dataset.secao === secao
        );
    });

    exibirMensagem('', '');

    try {

        if (secao === 'dashboard') {

            await carregarDashboard();

        } else if (secao === 'publicacoes') {

            await carregarPublicacoes();

        } else if (secao === 'usuarios') {

            await carregarUsuarios();
        }

    } catch (erro) {

        exibirMensagem(erro.message, 'erro');
    }
}

// Configurar menu
document.querySelectorAll(
    '.admin-menu button[data-secao]'
).forEach(botao => {

    botao.addEventListener('click', () => {

        mostrarSecao(botao.dataset.secao);
    });
});

// Filtrar publicações
filtroPublicacao.addEventListener(
    'change',
    carregarPublicacoes
);

// Atalho para publicações pendentes
document.getElementById('botao-ver-pendentes')
    .addEventListener('click', () => {

        filtroPublicacao.value = 'PENDENTE';

        mostrarSecao('publicacoes');
    });

// Logout
document.getElementById('botao-sair-admin')
    .addEventListener('click', sairAdmin);


   
// Inicializar painel administrativo
async function inicializarAdmin() {

    if (!tokenAdmin) {

        window.location.href = 'login.html';

        return;
    }

    try {

        // A API verifica as permissões reais
        await carregarDashboard();

        let usuario = {};

        try {

            usuario = JSON.parse(

                sessionStorage.getItem('usuario') || '{}'

            ) || {};

        } catch {

            usuario = {};
        }

        document.getElementById('nome-admin')
            .textContent = usuario.nome || 'Administrador';

        acesso.hidden = true;

        painel.hidden = false;

    } catch (erro) {

        painel.hidden = true;

        acesso.hidden = false;

        mensagemAcesso.textContent = erro.message;
    }
}

inicializarAdmin();

