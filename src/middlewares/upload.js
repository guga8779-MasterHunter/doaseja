
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Diretório de armazenamento
const pastaUploads = path.join(
    __dirname, '../../uploads'
);

// Criar diretório caso não exista
fs.mkdirSync(pastaUploads, { recursive: true });

// Formatos permitidos
const formatos = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

// Configuração do armazenamento
const armazenamento = multer.diskStorage({

    destination: (req, file, callback) => {

        callback(null, pastaUploads);

    },

    filename: (req, file, callback) => {

        const extensao = formatos[file.mimetype];

        const nome = crypto.randomUUID() + extensao;

        callback(null, nome);

    }
});

// Validar formato do arquivo
function filtroArquivo(req, file, callback) {

    if (!Object.hasOwn(formatos, file.mimetype)) {

        return callback(
            new Error('Formato de imagem não permitido.')
        );
    }

    callback(null, true);
}

// Configurar Multer
const upload = multer({

    storage: armazenamento,

    fileFilter: filtroArquivo,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5,
        fields: 6,
        fieldSize: 20000
    }

});

// Tratar erros de upload
function receberImagens(req, res, next) {

    upload.array('imagens', 5)(req, res, erro => {

        if (erro) {

            return res.status(400).json({
                mensagem:
                    'Envie até 5 imagens JPG, PNG ou WebP, com até 5 MB cada.'
            });
        }

        next();
    });
}

module.exports = receberImagens;
