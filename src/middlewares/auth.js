
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Verificar usuário autenticado
async function autenticar(req, res, next) {

    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            mensagem: 'Autenticação necessária.'
        });
    }

    const partes = authorization.split(' ');

    if (
        partes.length !== 2 ||
        partes[0] !== 'Bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensagem: 'Token de autenticação inválido.'
        });
    }

    let dados;

    try {

        dados = jwt.verify(
            partes[1],
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

    } catch (erro) {

        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }

    try {

        const [usuarios] = await pool.execute(
            `SELECT
                id_usuario,
                nome,
                email,
                telefone,
                cidade,
                estado,
                tipo_usuario
             FROM usuario
             WHERE id_usuario = ?`,
            [dados.id_usuario]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensagem: 'Usuário não encontrado.'
            });
        }

        req.usuario = usuarios[0];

        next();

    } catch (erro) {

        console.error('Erro de autenticação:', erro.code);

        return res.status(500).json({
            mensagem: 'Erro ao verificar autenticação.'
        });
    }
}

// Verificar permissão administrativa
function somenteAdmin(req, res, next) {

    if (
        !req.usuario ||
        req.usuario.tipo_usuario !== 'ADMIN'
    ) {
        return res.status(403).json({
            mensagem: 'Acesso restrito aos administradores.'
        });
    }

    next();
}

// Verificar autorização administrativa
async function autorizarAdmin(req, res, next) {

    try {

        const [usuarios] = await pool.execute(

            `SELECT id_usuario, tipo_usuario
             FROM usuario
             WHERE id_usuario = ?`,

            [req.usuario.id_usuario]

        );

        if (usuarios.length === 0) {

            return res.status(401).json({
                mensagem: 'Usuário não encontrado.'
            });
        }

        if (usuarios[0].tipo_usuario !== 'ADMIN') {

            return res.status(403).json({
                mensagem: 'Acesso restrito aos administradores.'
            });
        }

        next();

    } catch (erro) {

        console.error(
            'Erro ao verificar autorização:',
            erro.message
        );

        return res.status(500).json({
            mensagem: 'Erro ao verificar autorização.'
        });
    }
}

module.exports = {
    autenticar,
    somenteAdmin,
    autorizarAdmin,
};
