require('dotenv').config();

const express = require('express');
const path = require('path');
const pool = require('./src/config/database');
const rotasDoacoes = require('./src/routes/doacoes');
const rotasUsuarios = require('./src/routes/usuarios');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração dos middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Disponibiliza os arquivos do Front-End
app.use(express.static(path.join(__dirname, 'public')));

// Rota de teste do servidor
app.get('/api/status', (req, res) => {
    res.status(200).json({
        sistema: 'Doase.ja',
        status: 'online',
        mensagem: 'Servidor funcionando corretamente!'
    });
});

// Rota de teste do banco de dados
app.get('/api/database', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.status(200).json({
            banco: 'doaseja',
            status: 'conectado',
            mensagem: 'Conexao com MySQL realizada com sucesso!'
        });

    } catch (erro) {
        console.error('Código do erro:', erro.code);
        console.error('Mensagem do erro:', erro.message);
        console.error('Número do erro:', erro.errno);

        res.status(503).json({
            status: 'erro',
            mensagem: 'Nao foi possivel conectar ao banco de dados.'
        });
    }
});

// Rota para consultar as categorias cadastradas
app.get('/api/categorias', async (req, res) => {
    try {
        const [categorias] = await pool.query(
            'SELECT * FROM categoria ORDER BY id_categoria'
        );

        res.status(200).json(categorias);

    } catch (erro) {
        console.error('Erro ao consultar categorias:', erro.message);

        res.status(500).json({
            mensagem: 'Erro ao consultar categorias.'
        });
    }
});

// Rotas de doações
app.use('/api/doacoes', rotasDoacoes);

// Rotas de usuários
app.use('/api/usuarios', rotasUsuarios);


// Inicialização do servidor
app.listen(PORT, () => {
    console.log('====================================');
    console.log('Servidor Doase.ja iniciado!');
    console.log(`Acesse: http://localhost:${PORT}`);
    console.log('====================================');
});