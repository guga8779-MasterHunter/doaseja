const express = require('express');

const pool = require('../config/database');
const path = require('path');

const router = express.Router();

const doacaoController = require(
    '../controllers/doacaoController'
);

const { autenticar } = require('../middlewares/auth');

const receberImagens = require('../middlewares/upload');

// Rota pública
router.get('/', doacaoController.listarDoacoes);

// Rota protegida
router.post(
    '/',
    autenticar,
    receberImagens,
    doacaoController.publicarDoacao
);

// Consultar doações do próprio usuário
router.get(
    '/minhas',
    autenticar,
    doacaoController.minhasDoacoes
);

// Atualizar disponibilidade da própria doação
router.patch(
    '/:id/status',
    autenticar,
    doacaoController.atualizarStatus
);


// Consultar imagem da própria doação
router.get('/minhas/imagens/:arquivo', autenticar, async (req, res) => {

    try {

        const arquivo = req.params.arquivo;

        if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(arquivo)) {

            return res.sendStatus(404);
        }

        const [imagens] = await pool.execute(

            `SELECT i.id_imagem
             FROM imagem_doacao i

             INNER JOIN doacao d
                 ON d.id_doacao = i.id_doacao

             WHERE i.url_imagem = ?
               AND d.id_usuario = ?`,

            [
                `uploads/${arquivo}`,
                req.usuario.id_usuario
            ]

        );

        if (imagens.length === 0) {

            return res.sendStatus(404);
        }

        res.setHeader('X-Content-Type-Options', 'nosniff');

        res.setHeader('Cache-Control', 'no-store');

        res.sendFile(arquivo, {

            root: path.join(__dirname, '../../uploads')

        });

    } catch (erro) {

        console.error('Erro ao consultar imagem:', erro.message);

        res.sendStatus(500);
    }
});

// Consultar contato do doador
router.get(
    '/:id/contato',
    autenticar,
    doacaoController.consultarContato
);

// Consultar detalhes de uma doação
router.get(
    '/:id',
    doacaoController.detalharDoacao
);


module.exports = router;