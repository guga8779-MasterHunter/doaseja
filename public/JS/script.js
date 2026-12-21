
// Elementos da interface
const listaCategorias = document.getElementById('lista-categorias');
const listaDoacoes = document.getElementById('lista-doacoes');
const filtroCategoria = document.getElementById('filtro-categoria');

// Ícones associados às categorias cadastradas
const iconesCategorias = {
    1: '🛋️',
    2: '👕',
    3: '🍳',
    4: '💻',
    5: '📚',
    6: '🧸',
    7: '🐾',
    8: '📦'
};

// Consultar categorias através da API
async function carregarCategorias() {
    try {
        const resposta = await fetch('/api/categorias');

        if (!resposta.ok) {
            throw new Error('Falha ao consultar categorias.');
        }

        const categorias = await resposta.json();

        listaCategorias.replaceChildren();

        if (categorias.length === 0) {
            listaCategorias.textContent =
                'Nenhuma categoria cadastrada.';
            return;
        }

        categorias.forEach(categoria => {

            // Criar card da categoria
            const card = document.createElement('button');

            card.type = 'button';
            card.className = 'categoria-card';

            const icone = document.createElement('span');
            icone.className = 'categoria-icone';

            icone.textContent =
                iconesCategorias[categoria.id_categoria] || '📦';

            icone.setAttribute('aria-hidden', 'true');

            const titulo = document.createElement('h3');
            titulo.textContent = categoria.nome;

            card.append(icone, titulo);

            // Selecionar categoria ao clicar
            card.addEventListener('click', () => {

                filtroCategoria.value = categoria.id_categoria;

                carregarDoacoes();

                document.getElementById('doacoes')
                    .scrollIntoView({ behavior: 'smooth' });
            });

            listaCategorias.appendChild(card);

            // Adicionar categoria ao filtro
            const opcao = document.createElement('option');

            opcao.value = categoria.id_categoria;
            opcao.textContent = categoria.nome;

            filtroCategoria.appendChild(opcao);
        });

    } catch (erro) {
        console.error(erro);

        listaCategorias.textContent =
            'Não foi possível carregar as categorias.';
    }
}

// Organizar os filtros da pesquisa
function obterFiltros() {

    const filtros = new URLSearchParams();

    const campos = {

        palavra_chave: document
            .getElementById('campo-pesquisa').value.trim(),

        categoria: document
            .getElementById('filtro-categoria').value,

        cidade: document
            .getElementById('filtro-cidade').value.trim(),

        estado: document
            .getElementById('filtro-estado').value
            .trim().toUpperCase(),

        bairro: document
            .getElementById('filtro-bairro').value.trim()
    };

    Object.entries(campos).forEach(([chave, valor]) => {

        if (valor) {

            filtros.set(chave, valor);
        }
    });

    return filtros;
}

// Atualizar ano do rodapé
document.getElementById('ano-atual').textContent =
    new Date().getFullYear();

// Inicialização da página
carregarCategorias();


// Consultar doações através da API
async function carregarDoacoes() {

    listaDoacoes.textContent = 'Carregando doações...';

    try {

        const resposta = await fetch('/api/doacoes');

        if (!resposta.ok) {
            throw new Error('Falha ao consultar doações.');
        }

        const doacoes = await resposta.json();

        listaDoacoes.replaceChildren();

        if (doacoes.length === 0) {

            listaDoacoes.textContent =
                'Nenhuma doação disponível no momento.';

            return;
        }

        doacoes.forEach(doacao => {
            const card = criarCardDoacao(doacao);

            listaDoacoes.appendChild(card);
        });

    } catch (erro) {

        console.error(erro);

        listaDoacoes.textContent =
            'Não foi possível carregar as doações.';
    }
}

// Criar card de uma doação
function criarCardDoacao(doacao) {

    const card = document.createElement('article');
    card.className = 'doacao-card';

    // Imagem alternativa
    const placeholder = document.createElement('div');

    placeholder.className = 'imagem-placeholder';

    placeholder.textContent =
        iconesCategorias[doacao.id_categoria] || '📦';

    placeholder.setAttribute('aria-hidden', 'true');

    // Verificar se existe uma imagem local cadastrada
    if (
        doacao.imagem &&
        /^(imagens|uploads)\/[\w./-]+$/i.test(doacao.imagem) &&
        !doacao.imagem.includes('..')
    ) {

        const imagem = document.createElement('img');

        imagem.className = 'doacao-imagem';
        imagem.alt = doacao.titulo;
        imagem.loading = 'lazy';

        // Exibir alternativa caso a imagem não exista
        imagem.addEventListener('error', () => {
            imagem.replaceWith(placeholder);
        });

        imagem.src = '/' + doacao.imagem;

        card.appendChild(imagem);

    } else {

        card.appendChild(placeholder);
    }

    // Conteúdo do card
    const conteudo = document.createElement('div');
    conteudo.className = 'doacao-conteudo';

    // Etiqueta
    const etiqueta = document.createElement('span');
    etiqueta.className = 'etiqueta-gratuito';
    etiqueta.textContent = 'Gratuito';

    // Título
    const titulo = document.createElement('h3');
    titulo.textContent = doacao.titulo;

    // Categoria
    const categoria = document.createElement('p');
    categoria.className = 'doacao-categoria';
    categoria.textContent = doacao.categoria;

    // Descrição
    const descricao = document.createElement('p');
    descricao.className = 'doacao-descricao';
    descricao.textContent = doacao.descricao;

    // Localização
    const localizacao = document.createElement('p');
    localizacao.className = 'localizacao';

    localizacao.textContent =
        `📍 ${doacao.bairro}, ${doacao.cidade} - ${doacao.estado}`;

    // Botão de detalhes
    const botao = document.createElement('a');

    botao.className = 'botao';
    botao.textContent = 'Ver detalhes';

    botao.href =
        `detalhes.html?id=${encodeURIComponent(doacao.id_doacao)}`;

    // Organizar os elementos
    conteudo.append(
        etiqueta,
        titulo,
        categoria,
        descricao,
        localizacao,
        botao
    );

    card.appendChild(conteudo);

    return card;
}


// Controlar pesquisas simultâneas
let pesquisaAtual;

// Consultar doações com filtros
async function carregarDoacoes() {

    if (pesquisaAtual) {

        pesquisaAtual.abort();
    }

    const controlador = new AbortController();

    pesquisaAtual = controlador;

    const totalResultados = document.getElementById(
        'total-resultados'
    );

    listaDoacoes.textContent = 'Carregando doações...';

    totalResultados.textContent = '';

    try {

        const filtros = obterFiltros();

        const resposta = await fetch(

            `/api/doacoes?${filtros.toString()}`,

            {
                signal: controlador.signal
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {

            throw new Error(
                resultado.mensagem ||
                'Falha ao pesquisar doações.'
            );
        }

        if (controlador.signal.aborted) {
            return;
        }

        const doacoes = resultado;

        listaDoacoes.replaceChildren();

        // Informar quantidade de resultados
        totalResultados.textContent =
            doacoes.length === 1
                ? '1 doação encontrada'
                : `${doacoes.length} doações encontradas`;

        // Nenhum resultado encontrado
        if (doacoes.length === 0) {

            const mensagem = document.createElement('div');

            mensagem.className = 'sem-resultados';

            const titulo = document.createElement('h3');

            titulo.textContent = 'Nenhuma doação encontrada';

            const texto = document.createElement('p');

            texto.textContent =
                'Tente utilizar outras palavras ou remover alguns filtros.';

            mensagem.append(titulo, texto);

            listaDoacoes.appendChild(mensagem);

            return;
        }

        // Exibir os cards encontrados
        doacoes.forEach(doacao => {

            listaDoacoes.appendChild(
                criarCardDoacao(doacao)
            );

        });

    } catch (erro) {

        if (erro.name === 'AbortError') {
            return;
        }

        console.error(erro);

        listaDoacoes.textContent =
            erro.message || 'Não foi possível pesquisar doações.';
    }
}



// Atualizar menu de autenticação
async function atualizarMenuUsuario() {


    const areaUsuario = document.getElementById('area-usuario');
    const token = sessionStorage.getItem('token');

    if (!areaUsuario || !token) {
        return;
    }

    try {

        const resposta = await fetch('/api/usuarios/perfil', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (resposta.status === 401) {

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('usuario');

            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao consultar perfil.');
        }

        const usuario = await resposta.json();

        areaUsuario.replaceChildren();

        const saudacao = document.createElement('span');

        saudacao.textContent =
            `Olá, ${usuario.nome.split(' ')[0]}`;

        const botaoSair = document.createElement('button');

        botaoSair.type = 'button';
        botaoSair.className = 'botao-sair';
        botaoSair.textContent = 'Sair';

        botaoSair.addEventListener('click', () => {

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('usuario');

            window.location.href = 'index.html';

        });

        const linkMinhasDoacoes = document.createElement('a');

        linkMinhasDoacoes.href = 'minhas-doacoes.html';

        linkMinhasDoacoes.textContent = 'Minhas doações';

            areaUsuario.append(
              saudacao,
              linkMinhasDoacoes,
              botaoSair
            );

            // Exibir acesso administrativo
            if (usuario.tipo_usuario === 'ADMIN') {

                const linkAdmin = document.createElement('a');

                linkAdmin.href = 'admin.html';

                linkAdmin.textContent = 'Administração';

                linkAdmin.className = 'botao-secundario';

                areaUsuario.insertBefore(
                    linkAdmin,
                    botaoSair
                );
            }

    } catch (erro) {

        console.error('Erro ao consultar perfil:', erro);

    }
}

atualizarMenuUsuario();


// Pesquisar por palavra-chave
document.getElementById('form-pesquisa')
    .addEventListener('submit', evento => {

        evento.preventDefault();

        carregarDoacoes();

        document.getElementById('doacoes')
            .scrollIntoView({ behavior: 'smooth' });
    });

// Aplicar filtros
document.getElementById('botao-filtrar')
    .addEventListener('click', () => {

        carregarDoacoes();
    });

// Limpar todos os filtros
document.getElementById('botao-limpar')
    .addEventListener('click', () => {

        document.getElementById('campo-pesquisa').value = '';

        document.getElementById('filtro-categoria').value = '';

        document.getElementById('filtro-cidade').value = '';

        document.getElementById('filtro-estado').value = '';

        document.getElementById('filtro-bairro').value = '';

        carregarDoacoes();
    });

    