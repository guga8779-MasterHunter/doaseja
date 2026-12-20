
// Importacao das dependencias
require('dotenv').config();

const express = require('express');
const path = require('path');

// Inicializacao do Express
const app = express();

// Configuracao da porta
const PORT = process.env.PORT || 3000;

// Permitir o recebimento de dados em JSON
app.use(express.json());

// Permitir o recebimento de dados de formularios
app.use(express.urlencoded({ extended: true }));

// Disponibilizar os arquivos do Front-End
app.use(express.static(path.join(__dirname, 'public')));

// Rota de teste da API
app.get('/api/status', (req, res) => {
    res.status(200).json({
        sistema: 'Doase.ja',
        status: 'online',
        mensagem: 'Servidor funcionando corretamente!'
    });
});

// Inicializacao do servidor
app.listen(PORT, () => {
    console.log('====================================');
    console.log('Servidor Doase.ja iniciado!');
    console.log(`Acesse: http://localhost:${PORT}`);
    console.log('====================================');
});
