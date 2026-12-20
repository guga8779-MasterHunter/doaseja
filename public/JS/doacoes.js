
const formPublicacao = document.getElementById(
    'form-publicacao'
);

const token = sessionStorage.getItem('token');

// Redirecionar para o login
function redirecionarLogin() {

    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');

    window.location.href = 'login.html';
}

// Exibir mensagens
function exibirMensagem(texto, tipo) {

    const mensagem = document.getElementById('mensagem');

    mensagem.textContent = texto;

    mensagem.className = `mensagem ${tipo}`;
}

// Verificar autenticação
async function verificarUsuario() {

    if (!token) {

        redirecionarLogin();

        return false;
    }

    const resposta = await fetch('/api/usuarios/perfil', {

        headers: {
            Authorization: `Bearer ${token}`
        }

    });

    if (resposta.status === 401) {

        redirecionarLogin();

        return false;
    }

    if (!resposta.ok) {

        throw new Error('Não foi possível verificar o usuário.');
    }

    const usuario = await resposta.json();

    // Preencher localização automaticamente
    document.getElementById('cidade').value =
        usuario.cidade;

    document.getElementById('estado').value =
        usuario.estado;

    return true;
}

// Carregar categorias do MySQL
async function carregarCategorias() {

    const resposta = await fetch('/api/categorias');

    if (!resposta.ok) {

        throw new Error('Erro ao carregar categorias.');
    }

    const categorias = await resposta.json();

    const select = document.getElementById('categoria');

    select.replaceChildren(
        new Option('Selecione uma categoria', '')
    );

    categorias.forEach(categoria => {

        select.appendChild(

            new Option(
                categoria.nome,
                categoria.id_categoria
            )

        );
    });

    if (categorias.length === 0) {

        throw new Error('Nenhuma categoria cadastrada.');
    }
}

// Validar arquivos selecionados
function validarArquivos(arquivos) {

    const formatos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (arquivos.length > 5) {

        return 'Selecione no máximo 5 imagens.';
    }

    for (const arquivo of arquivos) {

        if (!formatos.includes(arquivo.type)) {

            return 'Selecione apenas imagens JPG, PNG ou WebP.';
        }

        if (arquivo.size > 5 * 1024 * 1024) {

            return 'Cada imagem deve possuir até 5 MB.';
        }
    }

    return null;
}

// Configurar formulário
if (formPublicacao) {

    const inputImagens = document.getElementById('imagens');

    const preview = document.getElementById('preview-imagens');

    const botao = formPublicacao.querySelector(
        'button[type="submit"]'
    );

    // Exibir prévia das fotografias
    inputImagens.addEventListener('change', () => {

        preview.replaceChildren();

        const arquivos = Array.from(inputImagens.files);

        const erro = validarArquivos(arquivos);

        if (erro) {

            exibirMensagem(erro, 'erro');

            inputImagens.value = '';

            return;
        }

        exibirMensagem('', '');

        arquivos.forEach(arquivo => {

            const imagem = document.createElement('img');

            const url = URL.createObjectURL(arquivo);

            imagem.src = url;
            imagem.alt = 'Prévia da fotografia selecionada';

            imagem.onload = () => {
                URL.revokeObjectURL(url);
            };

            imagem.onerror = () => {
                URL.revokeObjectURL(url);
            };

            preview.appendChild(imagem);

        });
    });

    // Enviar publicação
    formPublicacao.addEventListener('submit', async evento => {

        evento.preventDefault();

        const erroArquivos = validarArquivos(
            Array.from(inputImagens.files)
        );

        if (erroArquivos) {

            exibirMensagem(erroArquivos, 'erro');

            return;
        }

        const dados = new FormData(formPublicacao);

        // Evitar envio de arquivo vazio
        if (inputImagens.files.length === 0) {

            dados.delete('imagens');
        }

        botao.disabled = true;
        botao.textContent = 'Publicando...';

        try {

            const resposta = await fetch('/api/doacoes', {

                method: 'POST',

                headers: {
                    Authorization: `Bearer ${token}`
                },

                body: dados

            });

            if (resposta.status === 401) {

                redirecionarLogin();

                return;
            }

            const resultado = await resposta.json();

            if (!resposta.ok) {

                throw new Error(resultado.mensagem);
            }

            exibirMensagem(resultado.mensagem, 'sucesso');

            formPublicacao.reset();

            preview.replaceChildren();

            setTimeout(() => {

                window.location.href = 'minhas-doacoes.html';

            }, 1800);

        } catch (erro) {

            exibirMensagem(
                erro.message || 'Erro ao publicar doação.',
                'erro'
            );

            botao.disabled = false;

            botao.textContent = 'Publicar doação';
        }

    });

    // Inicializar página
    async function inicializar() {

        try {

            const autenticado = await verificarUsuario();

            if (!autenticado) {
                return;
            }

            await carregarCategorias();

            botao.disabled = false;

        } catch (erro) {

            exibirMensagem(erro.message, 'erro');
        }
    }

    inicializar();
}


const listaMinhasDoacoes = document.getElementById(
    'minhas-doacoes'
);

// Consultar próprias doações
async function carregarMinhasDoacoes() {

    if (!token) {

        redirecionarLogin();

        return;
    }

    try {

        const resposta = await fetch('/api/doacoes/minhas', {

            headers: {
                Authorization: `Bearer ${token}`
            }

        });

        if (resposta.status === 401) {

            redirecionarLogin();

            return;
        }

        if (!resposta.ok) {

            throw new Error('Erro ao consultar doações.');
        }

        const doacoes = await resposta.json();

        listaMinhasDoacoes.replaceChildren();

        if (doacoes.length === 0) {

            listaMinhasDoacoes.textContent =
                'Você ainda não possui doações cadastradas.';

            return;
        }

        doacoes.forEach(doacao => {

            listaMinhasDoacoes.appendChild(
                criarMinhaDoacao(doacao)
            );

        });

    } catch (erro) {

        listaMinhasDoacoes.textContent = erro.message;
    }
}

// Carregar imagem protegida
async function carregarImagemPrivada(imagem, caminho) {

    try {

        const arquivo = caminho.split('/').pop();

        const resposta = await fetch(

            `/api/doacoes/minhas/imagens/${encodeURIComponent(arquivo)}`,

            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!resposta.ok) {
            return;
        }

        const blob = await resposta.blob();

        const url = URL.createObjectURL(blob);

        imagem.onload = () => URL.revokeObjectURL(url);
        imagem.onerror = () => URL.revokeObjectURL(url);

        imagem.src = url;

    } catch (erro) {

        console.error('Erro ao carregar imagem:', erro);
    }
}

// Criar card da própria doação
function criarMinhaDoacao(doacao) {

    const card = document.createElement('article');

    card.className = 'minha-doacao-card';

    const cabecalho = document.createElement('div');

    cabecalho.className = 'minha-doacao-cabecalho';

    const imagem = document.createElement('img');

    imagem.className = 'minha-doacao-imagem';
    imagem.alt = doacao.titulo;

    imagem.addEventListener('error', () => {

        imagem.style.display = 'none';
    });

    if (doacao.imagem?.startsWith('uploads/')) {

        carregarImagemPrivada(imagem, doacao.imagem);

    } else if (
        doacao.imagem?.startsWith('imagens/') &&
        !doacao.imagem.includes('..')
    ) {

        imagem.src = '/' + doacao.imagem;

    } else {

        imagem.style.display = 'none';
    }

    const informacoes = document.createElement('div');

    const titulo = document.createElement('h3');

    titulo.textContent = doacao.titulo;

    const localizacao = document.createElement('p');

    localizacao.textContent =
        `${doacao.bairro}, ${doacao.cidade} - ${doacao.estado}`;

    localizacao.className = 'localizacao';

    const etiqueta = document.createElement('span');

    etiqueta.className =
        `status-publicacao ${doacao.status_publicacao.toLowerCase()}`;

    etiqueta.textContent = doacao.status_publicacao;

    informacoes.append(titulo, localizacao, etiqueta);

    cabecalho.append(imagem, informacoes);

    // Controle de disponibilidade
    const controles = document.createElement('div');

    controles.className = 'controles-doacao';

    const select = document.createElement('select');

    select.setAttribute(
        'aria-label',
        `Disponibilidade de ${doacao.titulo}`
    );

    const status = [

        ['DISPONIVEL', 'Disponível'],
        ['RESERVADA', 'Reservada'],

        doacao.id_categoria === 7
            ? ['ADOTADA', 'Adotada']
            : ['DOADA', 'Doada']

    ];

    status.forEach(([valor, texto]) => {

        select.appendChild(new Option(texto, valor));

    });

    select.value = doacao.status_doacao;

    const botao = document.createElement('button');

    botao.type = 'button';
    botao.className = 'botao';
    botao.textContent = 'Salvar status';

    botao.addEventListener('click', async () => {

        botao.disabled = true;

        try {

            const resposta = await fetch(

                `/api/doacoes/${doacao.id_doacao}/status`,

                {
                    method: 'PATCH',

                    headers: {

                        'Content-Type': 'application/json',

                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({

                        status_doacao: select.value

                    })
                }
            );

            if (resposta.status === 401) {

                redirecionarLogin();

                return;
            }

            const resultado = await resposta.json();

            if (!resposta.ok) {

                throw new Error(resultado.mensagem);
            }

            exibirMensagem(resultado.mensagem, 'sucesso');

        } catch (erro) {

            exibirMensagem(erro.message, 'erro');

        } finally {

            botao.disabled = false;
        }
    });

    controles.append(select, botao);

    card.append(cabecalho, controles);

    return card;
}

// Inicializar página Minhas doações
if (listaMinhasDoacoes) {

    carregarMinhasDoacoes();
}

