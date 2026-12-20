const express = require('express');

const router = express.Router();

const doacaoController = require(
    '../controllers/doacaoController'
);

// Consultar doações disponíveis
router.get('/', doacaoController.listarDoacoes);

module.exports = router;