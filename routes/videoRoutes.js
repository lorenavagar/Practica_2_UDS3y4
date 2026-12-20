const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const { verificarToken, verificarTokenOpcional } = require('../utils/age');
const { validarCrearVideo, validarMongoId } = require('../utils/validators');

/**
 * @swagger
 * /api/videos:
 *   get:
 *     summary: Obtener todos los vídeos (Filtra +18 si no es mayor de edad)
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: load
 *         schema:
 *           type: string
 *           enum: [lazy, full]
 *     responses:
 *       200:
 *         description: Lista de vídeos
 */
router.get('/', verificarTokenOpcional, videoController.obtenerVideos);
/**
 * @swagger
 * /api/videos/author/{authorId}:
 *   get:
 *     summary: Obtener vídeos por autor (Filtra +18)
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: authorId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vídeos del autor
 */
router.get('/author/:authorId', verificarTokenOpcional, videoController.obtenerVideoPorAutor);
/**
 * @swagger
 * /api/videos/{id}:
 *   get:
 *     summary: Obtener detalle de un vídeo por ID
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle del vídeo
 *       403:
 *         description: Acceso denegado (+18)
 */
router.get('/:id', verificarTokenOpcional, validarMongoId, videoController.obtenerVideoPorId);
/**
 * @swagger
 * /api/videos:
 *   post:
 *     summary: Subir un nuevo vídeo (Requiere autenticación)
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, videoUrl]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               thumbnailUrl:
 *                 type: string
 *               videoUrl:
 *                 type: string
 *               isForMinors:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Vídeo subido con éxito
 */
router.post('/', verificarToken, validarCrearVideo, videoController.crearVideo);
/**
 * @swagger
 * /api/videos/{id}:
 *   put:
 *     summary: Actualizar un vídeo propio
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Vídeo modificado
 *       403:
 *         description: No eres el autor del vídeo
 */
router.put('/:id', verificarToken, validarMongoId, videoController.actualizarVideo);
/**
 * @swagger
 * /api/videos/{id}:
 *   delete:
 *     summary: Borrado lógico de un vídeo propio
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vídeo eliminado lógicamente
 *       403:
 *         description: No eres el autor del vídeo
 */
router.delete('/:id', verificarToken, validarMongoId, videoController.borrarVideo);

module.exports = router;
