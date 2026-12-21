
const pool = require('../config/database');

// Consultar indicadores administrativos
async function consultarDashboard(req, res) {

    try {

        const [resultado] = await pool.execute(`

            SELECT

                (SELECT COUNT(*)
                 FROM usuario) AS total_usuarios,

                (SELECT COUNT(*)
                 FROM doacao) AS total_doacoes,

                (SELECT COUNT(*)
                 FROM doacao
                 WHERE status_publicacao = 'PENDENTE')
                 AS pendentes,

                (SELECT COUNT(*)
                 FROM doacao
                 WHERE status_publicacao = 'APROVADA')
                 AS aprovadas,

                (SELECT COUNT(*)
                 FROM doacao
                 WHERE status_publicacao = 'REJEITADA')
                 AS rejeitadas,

                (SELECT COUNT(*)
                 FROM doacao
                 WHERE status_doacao = 'DOADA')
                 AS doadas,

                (SELECT COUNT(*)
                 FROM doacao
                 WHERE status_doacao = 'ADOTADA')
                 AS adotadas

        `);

        return res.status(200).json(resultado[0]);

    } catch (erro) {

        console.error(
            'Erro ao consultar dashboard:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao consultar indicadores.'
        });
    }
}


// Listar publicações para administração
async function listarPublicacoes(req, res) {

    try {

        const { status = '' } = req.query;

        const statusValidos = [
            '',
            'PENDENTE',
            'APROVADA',
            'REJEITADA'
        ];

        if (!statusValidos.includes(status)) {

            return res.status(400).json({
                mensagem: 'Status de publicação inválido.'
            });
        }

        let sql = `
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
                c.nome AS categoria,
                u.nome AS doador

            FROM doacao d

            INNER JOIN categoria c
                ON d.id_categoria = c.id_categoria

            INNER JOIN usuario u
                ON d.id_usuario = u.id_usuario

            WHERE 1 = 1
        `;

        const parametros = [];

        if (status) {

            sql += ' AND d.status_publicacao = ?';

            parametros.push(status);
        }

        sql += `
            ORDER BY
                CASE
                    WHEN d.status_publicacao = 'PENDENTE'
                    THEN 0
                    ELSE 1
                END,
                d.data_publicacao DESC,
                d.id_doacao DESC
        `;

        const [publicacoes] = await pool.execute(
            sql,
            parametros
        );

        return res.status(200).json(publicacoes);

    } catch (erro) {

        console.error(
            'Erro ao listar publicações:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao consultar publicações.'
        });
    }
}


// Consultar fotografias para moderação
async function listarImagens(req, res) {

    try {

        const idDoacao = Number(req.params.id);

        if (
            !Number.isSafeInteger(idDoacao) ||
            idDoacao <= 0
        ) {

            return res.status(400).json({
                mensagem: 'Identificador inválido.'
            });
        }

        const [doacoes] = await pool.execute(

            `SELECT id_doacao
             FROM doacao
             WHERE id_doacao = ?`,

            [idDoacao]
        );

        if (doacoes.length === 0) {

            return res.status(404).json({
                mensagem: 'Doação não encontrada.'
            });
        }

        const [imagens] = await pool.execute(

            `SELECT id_imagem, url_imagem
             FROM imagem_doacao
             WHERE id_doacao = ?
             ORDER BY id_imagem`,

            [idDoacao]
        );

        return res.status(200).json(imagens);

    } catch (erro) {

        console.error(
            'Erro ao consultar imagens:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao consultar fotografias.'
        });
    }
}



// Aprovar ou rejeitar uma publicação
async function moderarPublicacao(req, res) {

    try {

        const idDoacao = Number(req.params.id);

        const { status_publicacao } = req.body || {};

        const statusPermitidos = [
            'APROVADA',
            'REJEITADA'
        ];

        if (
            !Number.isSafeInteger(idDoacao) ||
            idDoacao <= 0 ||
            !statusPermitidos.includes(status_publicacao)
        ) {

            return res.status(400).json({
                mensagem: 'Dados de moderação inválidos.'
            });
        }

        const [doacoes] = await pool.execute(

            `SELECT id_doacao
             FROM doacao
             WHERE id_doacao = ?`,

            [idDoacao]
        );

        if (doacoes.length === 0) {

            return res.status(404).json({
                mensagem: 'Publicação não encontrada.'
            });
        }

        await pool.execute(

            `UPDATE doacao
             SET status_publicacao = ?
             WHERE id_doacao = ?`,

            [
                status_publicacao,
                idDoacao
            ]
        );

        const mensagem =
            status_publicacao === 'APROVADA'
                ? 'Publicação aprovada com sucesso!'
                : 'Publicação rejeitada com sucesso!';

        console.log(
            'Moderação administrativa:',
            {
                administrador: req.usuario.id_usuario,
                doacao: idDoacao,
                status: status_publicacao,
                data: new Date().toISOString()
            }
        );

        return res.status(200).json({
            mensagem,
            status_publicacao
        });

    } catch (erro) {

        console.error(
            'Erro ao moderar publicação:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao moderar publicação.'
        });
    }
}


// Consultar usuários cadastrados
async function listarUsuarios(req, res) {

    try {

        const [usuarios] = await pool.execute(`

            SELECT
                id_usuario,
                nome,
                email,
                cidade,
                estado,
                tipo_usuario,
                data_cadastro

            FROM usuario

            ORDER BY data_cadastro DESC,
                     id_usuario DESC

        `);

        return res.status(200).json(usuarios);

    } catch (erro) {

        console.error(
            'Erro ao consultar usuários:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao consultar usuários.'
        });
    }
}

module.exports = {
    consultarDashboard,
    listarPublicacoes,
    listarImagens,
    moderarPublicacao,
    listarUsuarios
};
