const { check, validationResult } = require('express-validator');

// Middleware genérico que recoge los errores de validación y frena la petición si algo está mal
const validarCampos = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            ok: false,
            mensaje: "Error de validación en los datos enviados",
            errores: errors.array()
        });
    }
    next();
};

//Validadores para Usuarios
const validarRegistroUsuario = [
    check('userName', 'El nombre de usuario es obligatorio').notEmpty().trim(),
    check('fullName', 'Debe poner el nombre completo').notEmpty().trim(),
    check('email', 'Debe ser un correo electrónico válido').isEmail().normalizeEmail(),
    check('password', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 }),
    check('birthDate', 'La fecha de nacimiento debe tener formato válido (Año-Mes-Dia)').isISO8601(),
    validarCampos
];

const validarLogin = [
    check('email', 'El correo electrónico es obligatorio y debe ser válido').isEmail(),
    check('password', 'La contraseña es obligatoria').notEmpty(),
    validarCampos
];

//Validadores para Vídeos
const validarCrearVideo = [
    check('title', 'El título del vídeo es obligatorio').notEmpty().trim(),
    check('videoUrl', 'La URL del vídeo debe ser válida').isURL(),
    check('thumbnailUrl', 'La URL de la miniatura debe ser válida').optional().isURL(),
    check('isForMinors', 'El campo isForMinors debe ser valor true o false').optional().isBoolean(),
    validarCampos
];

//Validadores para Suscripciones, Comentarios y Likes
const validarSuscripcion = [
    check('subscribedTo', 'El ID del canal debe ser un ObjectId válido de MongoDB').isMongoId(),
    validarCampos
];

const validarComentario = [
    check('content', 'El contenido del comentario no puede estar vacío').notEmpty().trim(),
    check('video', 'ID de vídeo inválido').optional().isMongoId(),
    check('parentComment', 'ID de comentario principal inválido').optional().isMongoId(),
    validarCampos
];

const validarLike = [
    check('video', 'El ID del vídeo debe ser un ObjectId válido de MongoDB').isMongoId(),
    validarCampos
];

// Validador genérico para parámetros :id en las URLs
const validarMongoId = [
    check('id', 'El ID proporcionado en la URL no es válido').isMongoId(),
    validarCampos
];

module.exports = {
    validarRegistroUsuario,
    validarLogin,
    validarCrearVideo,
    validarSuscripcion,
    validarComentario,
    validarLike,
    validarMongoId
};
