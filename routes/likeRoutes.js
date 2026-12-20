const express = require('express');
const router = express.Router();
const likeController = require('../controllers/likeController');
const { verificarToken } = require('../utils/age');
const { validarLike } = require('../utils/validators');

router.get('/count/:videoId', likeController.LikesCount);

router.post('/', verificarToken, validarLike, likeController.crearLike);
router.delete('/:videoId', verificarToken, likeController.rmLike);
router.get('/video/:videoId', verificarToken, likeController.obtLikeMiVideo);
router.get('/my-likes', verificarToken, likeController.obtenerLikesDados);

module.exports = router;
