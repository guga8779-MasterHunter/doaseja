const express = require('express');

const router = express.Router();

const usuarioController = require(
    '../controllers/usuarioController'
);

const { autenticar } = require('../middlewares/auth');

// Rotas públicas
router.post('/cadastro', usuarioController.cadastrar);

router.post('/login', usuarioController.login);

// Rota protegida
router.get('/perfil', autenticar, usuarioController.perfil);

module.exports = router;