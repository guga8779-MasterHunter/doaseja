
const pool = require('../config/database');
const fs = require('fs/promises');

// Consultar doações disponíveis
async function listarDoacoes(req, res) {
    try {

        const sql = `
            SELECT
                d.id_doacao,
                d.titulo,
                d.descricao,
                d.cidade,
                d.estado,
                d.bairro,
                d.status_doacao,
                d.data_publicacao,
                d.id_categoria,
                c.nome AS categoria,

                (
                    SELECT i.url_imagem
                    FROM imagem_doacao i
                    WHERE i.id_doacao = d.id_doacao
                    ORDER BY i.id_imagem
                    LIMIT 1
                ) AS imagem

            FROM doacao d

            INNER JOIN categoria c
                ON d.id_categoria = c.id_categoria

            WHERE d.status_publicacao = 'APROVADA'
                AND d.status_doacao = 'DISPONIVEL'

            ORDER BY d.data_publicacao DESC,
                     d.id_doacao DESC
        `;

        const [doacoes] = await pool.query(sql);

        res.status(200).json(doacoes);

    } catch (erro) {

        console.error('Erro ao consultar doações:', erro.message);

        res.status(500).json({
            mensagem: 'Erro ao consultar doações.'
        });
    }
}


// Estados brasileiros
const estadosValidos = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF',
    'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
    'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS',
    'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

// Remover arquivos em caso de falha
async function removerImagens(arquivos) {

    await Promise.allSettled(
        arquivos.map(arquivo => fs.unlink(arquivo.path))
    );
}

// Verificar assinatura básica dos arquivos
async function validarImagem(arquivo) {

    const dados = await fs.readFile(arquivo.path);

    if (arquivo.mimetype === 'image/jpeg') {

        return dados.length >= 3 &&
            dados[0] === 0xFF &&
            dados[1] === 0xD8 &&
            dados[2] === 0xFF;
    }

    if (arquivo.mimetype === 'image/png') {

        return dados.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        );
    }

    if (arquivo.mimetype === 'image/webp') {

        return dados.toString('ascii', 0, 4) === 'RIFF' &&
            dados.toString('ascii', 8, 12) === 'WEBP';
    }

    return false;
}

// Publicar uma nova doação
async function publicarDoacao(req, res) {

    let conexao;

    const arquivos = req.files || [];

    try {

        const {
            titulo,
            descricao,
            id_categoria,
            cidade,
            estado,
            bairro
        } = req.body || {};

        const campos = [
            titulo, descricao, id_categoria,
            cidade, estado, bairro
        ];

        // Validar campos obrigatórios
        if (campos.some(campo =>
            typeof campo !== 'string' ||
            !campo.trim()
        )) {

            await removerImagens(arquivos);

            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        const categoriaId = Number(id_categoria);
        const estadoNormalizado = estado.trim().toUpperCase();

        // Validar categoria
        if (
            !Number.isSafeInteger(categoriaId) ||
            categoriaId <= 0
        ) {

            await removerImagens(arquivos);

            return res.status(400).json({
                mensagem: 'Categoria inválida.'
            });
        }

        // Validar estado
        if (!estadosValidos.includes(estadoNormalizado)) {

            await removerImagens(arquivos);

            return res.status(400).json({
                mensagem: 'Informe um estado válido.'
            });
        }

        // Validar tamanho dos campos
        if (
            titulo.trim().length > 120 ||
            descricao.trim().length > 5000 ||
            cidade.trim().length > 100 ||
            bairro.trim().length > 100
        ) {

            await removerImagens(arquivos);

            return res.status(400).json({
                mensagem: 'Um dos campos excede o tamanho permitido.'
            });
        }

        // Verificar conteúdo básico das imagens
        for (const arquivo of arquivos) {

            if (!(await validarImagem(arquivo))) {

                await removerImagens(arquivos);

                return res.status(400).json({
                    mensagem: 'Uma das imagens enviadas é inválida.'
                });
            }
        }

        conexao = await pool.getConnection();

        // Iniciar transação
        await conexao.beginTransaction();

        // Verificar existência da categoria
        const [categorias] = await conexao.execute(
            `SELECT id_categoria
             FROM categoria
             WHERE id_categoria = ?`,
            [categoriaId]
        );

        if (categorias.length === 0) {

            await conexao.rollback();

            await removerImagens(arquivos);

            return res.status(400).json({
                mensagem: 'Categoria não encontrada.'
            });
        }

        // Inserir doação
        const sql = `
            INSERT INTO doacao (
                titulo,
                descricao,
                cidade,
                estado,
                bairro,
                status_doacao,
                status_publicacao,
                id_usuario,
                id_categoria
            )
            VALUES (
                ?, ?, ?, ?, ?,
                'DISPONIVEL',
                'PENDENTE',
                ?, ?
            )
        `;

        const [resultado] = await conexao.execute(sql, [

            titulo.trim(),
            descricao.trim(),
            cidade.trim(),
            estadoNormalizado,
            bairro.trim(),
            req.usuario.id_usuario,
            categoriaId

        ]);

        const idDoacao = resultado.insertId;

        // Registrar caminhos das imagens
        for (const arquivo of arquivos) {

            await conexao.execute(

                `INSERT INTO imagem_doacao (
                    url_imagem,
                    id_doacao
                )
                VALUES (?, ?)`,

                [
                    `uploads/${arquivo.filename}`,
                    idDoacao
                ]

            );
        }

        // Confirmar operações
        await conexao.commit();

        return res.status(201).json({

            mensagem:
                'Doação cadastrada com sucesso! Aguarde a aprovação.',

            id_doacao: idDoacao,

            status_publicacao: 'PENDENTE'

        });

    } catch (erro) {

        if (conexao) {

            await conexao.rollback().catch(console.error);
        }

        await removerImagens(arquivos);

        console.error(
            'Erro ao publicar doação:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Não foi possível publicar a doação.'
        });

    } finally {

        if (conexao) {
            conexao.release();
        }
    }
}


// Consultar doações do usuário autenticado
async function minhasDoacoes(req, res) {

    try {

        const sql = `
            SELECT
                d.id_doacao,
                d.titulo,
                d.descricao,
                d.cidade,
                d.estado,
                d.bairro,
                d.status_doacao,
                d.status_publicacao,
                d.data_publicacao,
                d.id_categoria,
                c.nome AS categoria,

                (
                    SELECT i.url_imagem
                    FROM imagem_doacao i
                    WHERE i.id_doacao = d.id_doacao
                    ORDER BY i.id_imagem
                    LIMIT 1
                ) AS imagem

            FROM doacao d

            INNER JOIN categoria c
                ON d.id_categoria = c.id_categoria

            WHERE d.id_usuario = ?

            ORDER BY d.data_publicacao DESC,
                     d.id_doacao DESC
        `;

        const [doacoes] = await pool.execute(

            sql,

            [req.usuario.id_usuario]

        );

        return res.status(200).json(doacoes);

    } catch (erro) {

        console.error(
            'Erro ao consultar minhas doações:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao consultar suas doações.'
        });
    }
}


// Atualizar disponibilidade da doação
async function atualizarStatus(req, res) {

    try {

        const idDoacao = Number(req.params.id);

        const { status_doacao } = req.body || {};

        const statusValidos = [
            'DISPONIVEL',
            'RESERVADA',
            'DOADA',
            'ADOTADA'
        ];

        if (
            !Number.isSafeInteger(idDoacao) ||
            idDoacao <= 0 ||
            !statusValidos.includes(status_doacao)
        ) {

            return res.status(400).json({
                mensagem: 'Dados inválidos.'
            });
        }

        // Verificar propriedade da doação
        const [doacoes] = await pool.execute(

            `SELECT id_doacao, id_categoria
             FROM doacao
             WHERE id_doacao = ?
               AND id_usuario = ?`,

            [idDoacao, req.usuario.id_usuario]

        );

        if (doacoes.length === 0) {

            return res.status(404).json({
                mensagem: 'Doação não encontrada.'
            });
        }

        // Categoria 7: animais para adoção
        const animal = doacoes[0].id_categoria === 7;

        if (
            (animal && status_doacao === 'DOADA') ||
            (!animal && status_doacao === 'ADOTADA')
        ) {

            return res.status(400).json({
                mensagem: 'Status incompatível com a categoria.'
            });
        }

        // Atualizar somente a própria doação
        await pool.execute(

            `UPDATE doacao
             SET status_doacao = ?
             WHERE id_doacao = ?
               AND id_usuario = ?`,

            [
                status_doacao,
                idDoacao,
                req.usuario.id_usuario
            ]

        );

        return res.status(200).json({
            mensagem: 'Status atualizado com sucesso!'
        });

    } catch (erro) {

        console.error(
            'Erro ao atualizar status:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao atualizar a doação.'
        });
    }
}



module.exports = {
    listarDoacoes,
    publicarDoacao,
    minhasDoacoes,
    atualizarStatus
};
