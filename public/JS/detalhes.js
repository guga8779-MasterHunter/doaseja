
const conteudo = document.getElementById(
    'conteudo-detalhes'
);

const parametros = new URLSearchParams(
    window.location.search
);

const idDoacao = parametros.get('id');

// Criar elementos de forma segura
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

// Validar caminho das imagens
function caminhoValido(caminho) {

    return typeof caminho === 'string' &&
        /^(imagens|uploads)\/[\w./-]+$/i.test(caminho) &&
        !caminho.includes('..');
}

// Exibir mensagens
function exibirMensagem(texto, tipo) {

    const mensagem = document.getElementById('mensagem');

    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;
}

// Consultar detalhes
async function carregarDetalhes() {

    if (
        !idDoacao ||
        !/^\d+$/.test(idDoacao) ||
        Number(idDoacao) <= 0
    ) {

        conteudo.textContent = 'Doação inválida.';

        return;
    }

    try {

        const resposta = await fetch(
            `/api/doacoes/${encodeURIComponent(idDoacao)}`
        );

        const doacao = await resposta.json();

        if (!resposta.ok) {

            throw new Error(doacao.mensagem);
        }

        document.title =
            `${doacao.titulo} | Doase.ja`;

        exibirDetalhes(doacao);

    } catch (erro) {

        conteudo.textContent =
            erro.message || 'Erro ao carregar doação.';
    }
}

// Criar galeria de fotografias
function criarGaleria(doacao) {

    const galeria = criarElemento(
        'section',
        'galeria-doacao'
    );

    const imagens = (doacao.imagens || [])
        .filter(caminhoValido);

    const principal = criarElemento(
        'img',
        'imagem-principal'
    );

    principal.alt = doacao.titulo;

    const alternativa = criarElemento(
        'div',
        'imagem-placeholder detalhes-placeholder',
        '📦'
    );

    alternativa.hidden = true;

    principal.addEventListener('error', () => {

        principal.hidden = true;
        alternativa.hidden = false;
    });

    principal.addEventListener('load', () => {

        principal.hidden = false;
        alternativa.hidden = true;
    });

    galeria.append(principal, alternativa);

    if (imagens.length === 0) {

        principal.hidden = true;
        alternativa.hidden = false;

        return galeria;
    }

    principal.src = '/' + imagens[0];

    const miniaturas = criarElemento(
        'div',
        'miniaturas'
    );

    imagens.forEach((caminho, indice) => {

        const botao = criarElemento(
            'button',
            'miniatura'
        );

        botao.type = 'button';

        botao.setAttribute(
            'aria-label',
            `Visualizar fotografia ${indice + 1}`
        );

        const imagem = criarElemento('img');

        imagem.src = '/' + caminho;

        imagem.alt = `Fotografia ${indice + 1}`;

        imagem.addEventListener('error', () => {

            botao.hidden = true;
        });

        botao.addEventListener('click', () => {

            principal.src = '/' + caminho;
        });

        botao.appendChild(imagem);

        miniaturas.appendChild(botao);
    });

    galeria.appendChild(miniaturas);

    return galeria;
}

// Exibir informações da doação
function exibirDetalhes(doacao) {

    conteudo.replaceChildren();

    const layout = criarElemento(
        'div',
        'layout-detalhes'
    );

    const galeria = criarGaleria(doacao);

    const informacoes = criarElemento(
        'section',
        'informacoes-doacao'
    );

    const etiqueta = criarElemento(
        'span',
        'etiqueta-gratuito',
        'Gratuito · Disponível'
    );

    const titulo = criarElemento(
        'h1',
        '',
        doacao.titulo
    );

    const categoria = criarElemento(
        'p',
        'doacao-categoria',
        doacao.categoria
    );

    const localizacao = criarElemento(
        'p',
        'localizacao',
        `📍 ${doacao.bairro}, ${doacao.cidade} - ${doacao.estado}`
    );

    const tituloDescricao = criarElemento(
        'h2',
        '',
        'Sobre a doação'
    );

    const descricao = criarElemento(
        'p',
        'descricao-completa',
        doacao.descricao
    );

    const doador = criarElemento(
        'div',
        'informacoes-doador'
    );

    doador.append(

        criarElemento('small', '', 'Publicado por'),

        criarElemento('h3', '', doacao.doador)

    );

    const botaoContato = criarElemento(
        'button',
        'botao',
        'Entrar em contato'
    );

    botaoContato.type = 'button';

    const areaContato = criarElemento(
        'div',
        'area-contato'
    );

    botaoContato.addEventListener('click', () => {

        carregarContato(areaContato, botaoContato);
    });

    const orientacao = criarElemento(
        'p',
        'orientacao-contato',
        'Combine a retirada diretamente com o doador.'
    );

    informacoes.append(

        etiqueta,
        titulo,
        categoria,
        localizacao,
        document.createElement('hr'),
        tituloDescricao,
        descricao,
        document.createElement('hr'),
        doador,
        botaoContato,
        areaContato,
        orientacao

    );

    layout.append(galeria, informacoes);

    conteudo.appendChild(layout);
}

// Consultar contato protegido
async function carregarContato(areaContato, botao) {

    const token = sessionStorage.getItem('token');

    if (!token) {

        window.location.href = 'login.html';

        return;
    }

    botao.disabled = true;

    try {

        const resposta = await fetch(

            `/api/doacoes/${encodeURIComponent(idDoacao)}/contato`,

            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('usuario');

            sessionStorage.setItem(
                'retornoLogin',
                `detalhes.html?id=${encodeURIComponent(idDoacao)}`
            );

            window.location.href = 'login.html';

            return;
        }

        const contato = await resposta.json();

        if (!resposta.ok) {

            throw new Error(contato.mensagem);
        }

        areaContato.replaceChildren();

        const telefone = criarElemento(
            'p',
            '',
            `Telefone: ${contato.telefone}`
        );

        areaContato.appendChild(telefone);

        // Remover caracteres de formatação
        const numero = contato.telefone.replace(/\D/g, '');

        let numeroInternacional = '';

        // Número brasileiro com DDD
        if (
            numero.length === 10 ||
            numero.length === 11
        ) {

            numeroInternacional = '55' + numero;

        } else if (

            numero.startsWith('55') &&
            (numero.length === 12 || numero.length === 13)

        ) {

            numeroInternacional = numero;
        }

        // Disponibilizar links para contato
        if (numeroInternacional) {

            const linkTelefone = criarElemento(
                'a',
                'botao-secundario',
                'Ligar para o doador'
            );

            linkTelefone.href =
                `tel:+${numeroInternacional}`;

            const linkWhatsApp = criarElemento(
                'a',
                'botao-whatsapp',
                'Conversar pelo WhatsApp'
            );

            const mensagem =
                'Olá! Encontrei sua doação no Doase.ja e tenho interesse. Ela ainda está disponível?';

            linkWhatsApp.href =
                `https://wa.me/${numeroInternacional}?text=${encodeURIComponent(mensagem)}`;

            linkWhatsApp.target = '_blank';

            linkWhatsApp.rel = 'noopener noreferrer';

            areaContato.append(
                linkTelefone,
                linkWhatsApp
            );
        }

        botao.hidden = true;

    } catch (erro) {

        exibirMensagem(
            erro.message || 'Erro ao consultar contato.',
            'erro'
        );

    } finally {

        botao.disabled = false;
    }
}

// Inicializar página
carregarDetalhes();
