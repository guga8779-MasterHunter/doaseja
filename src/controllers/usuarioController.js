
const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Estados brasileiros
const estadosValidos = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF',
    'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
    'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS',
    'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

// Cadastro de usuário
async function cadastrar(req, res) {

    try {

        const {
            nome,
            email,
            senha,
            telefone,
            cidade,
            estado
        } = req.body || {};

        // Validar campos obrigatórios
        const campos = [
            nome, email, senha,
            telefone, cidade, estado
        ];

        if (campos.some(campo =>
            typeof campo !== 'string' ||
            !campo.trim()
        )) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        const emailNormalizado = email.trim().toLowerCase();
        const estadoNormalizado = estado.trim().toUpperCase();

        // Validar e-mail
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(emailNormalizado)) {
            return res.status(400).json({
                mensagem: 'Informe um e-mail válido.'
            });
        }

        // Validar senha
        if (
            senha.length < 8 ||
            Buffer.byteLength(senha, 'utf8') > 72
        ) {
            return res.status(400).json({
                mensagem:
                    'A senha deve ter no mínimo 8 caracteres e até 72 bytes.'
            });
        }

        // Validar estado
        if (!estadosValidos.includes(estadoNormalizado)) {
            return res.status(400).json({
                mensagem: 'Informe um estado válido.'
            });
        }

        // Validar tamanho dos campos
        if (
            nome.trim().length > 100 ||
            emailNormalizado.length > 150 ||
            telefone.trim().length > 20 ||
            cidade.trim().length > 100
        ) {
            return res.status(400).json({
                mensagem: 'Um dos campos excede o tamanho permitido.'
            });
        }

        // Verificar e-mail duplicado
        const [usuarios] = await pool.execute(
            'SELECT id_usuario FROM usuario WHERE email = ?',
            [emailNormalizado]
        );

        if (usuarios.length > 0) {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        // Gerar hash da senha
        const senhaHash = await bcrypt.hash(senha, 12);

        // Inserir usuário no banco
        const sql = `
            INSERT INTO usuario (
                nome,
                email,
                senha,
                telefone,
                cidade,
                estado,
                tipo_usuario
            )
            VALUES (?, ?, ?, ?, ?, ?, 'COMUM')
        `;

        const [resultado] = await pool.execute(sql, [
            nome.trim(),
            emailNormalizado,
            senhaHash,
            telefone.trim(),
            cidade.trim(),
            estadoNormalizado
        ]);

        return res.status(201).json({
            mensagem: 'Cadastro realizado com sucesso!',
            id_usuario: resultado.insertId
        });

    } catch (erro) {

        // Impedir duplicidade mesmo em cadastros simultâneos
        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        console.error('Erro no cadastro:', erro.code);

        return res.status(500).json({
            mensagem: 'Não foi possível realizar o cadastro.'
        });
    }
}

// Login de usuário
async function login(req, res) {

    try {

        const { email, senha } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof senha !== 'string' ||
            !email.trim() ||
            !senha ||
            Buffer.byteLength(senha, 'utf8') > 72
        ) {
            return res.status(400).json({
                mensagem: 'Informe o e-mail e a senha corretamente.'
            });
        }

        // Consultar usuário
        const [usuarios] = await pool.execute(
            'SELECT * FROM usuario WHERE email = ?',
            [email.trim().toLowerCase()]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        const usuario = usuarios[0];

        // Comparar senha informada com o hash
        const senhaValida = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaValida) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        // Gerar token de autenticação
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario
            },
            process.env.JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: process.env.JWT_EXPIRES_IN || '2h'
            }
        );

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email,
                tipo_usuario: usuario.tipo_usuario
            }
        });

    } catch (erro) {

        console.error('Erro no login:', erro.code || erro.name);

        return res.status(500).json({
            mensagem: 'Não foi possível realizar o login.'
        });
    }
}

// Consultar perfil autenticado
function perfil(req, res) {

    return res.status(200).json(req.usuario);

}

module.exports = {
    cadastrar,
    login,
    perfil
};
