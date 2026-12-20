const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { verificarToken } = require('../utils/age');
const { validarComentario, validarMongoId } = require('../utils/validators');

router.get('/video/:videoId', commentController.obtenerComentariosPorVideo);
router.get('/user/:userId', commentController.obtenerComentarioByUser);

router.post('/', verificarToken, validarComentario, commentController.crearComentario);
router.put('/:id', verificarToken, validarMongoId, commentController.updateComment);
router.delete('/:id', verificarToken, validarMongoId, commentController.deleteComment);

module.exports = router;
