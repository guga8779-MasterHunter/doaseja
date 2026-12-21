
const express = require('express');
const path = require('path');

const pool = require('../config/database');

const router = express.Router();

const adminController = require(
    '../controllers/adminController'
);

const {
    autenticar,
    autorizarAdmin
} = require('../middlewares/auth');

// Proteger todas as rotas administrativas
router.use(autenticar, autorizarAdmin);

// Dashboard
router.get(
    '/dashboard',
    adminController.consultarDashboard
);

// Publicações
router.get(
    '/publicacoes',
    adminController.listarPublicacoes
);

// Fotografias da publicação
router.get(
    '/publicacoes/:id/imagens',
    adminController.listarImagens
);

// Aprovar ou rejeitar
router.patch(
    '/publicacoes/:id/status',
    adminController.moderarPublicacao
);

// Usuários
router.get(
    '/usuarios',
    adminController.listarUsuarios
);

// Acesso administrativo às imagens privadas
router.get('/imagens/:arquivo', async (req, res) => {

    try {

        const arquivo = req.params.arquivo;

        if (
            !/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(arquivo)
        ) {

            return res.sendStatus(404);
        }

        const [imagens] = await pool.execute(

            `SELECT id_imagem
             FROM imagem_doacao
             WHERE url_imagem = ?`,

            [`uploads/${arquivo}`]

        );

        if (imagens.length === 0) {

            return res.sendStatus(404);
        }

        res.setHeader(
            'X-Content-Type-Options',
            'nosniff'
        );

        res.setHeader(
            'Cache-Control',
            'no-store'
        );

        res.sendFile(arquivo, {

            root: path.join(
                __dirname,
                '../../uploads'
            )

        });

    } catch (erro) {

        console.error(
            'Erro ao consultar imagem:',
            erro.message
        );

        return res.sendStatus(500);
    }
});

module.exports = router;
