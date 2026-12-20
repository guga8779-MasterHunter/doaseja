
const pool = require('../config/database');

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

module.exports = {
    listarDoacoes
};
