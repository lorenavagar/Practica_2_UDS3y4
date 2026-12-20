const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verificarToken } = require('../utils/age');
const { validarRegistroUsuario, validarLogin, validarMongoId } = require('../utils/validators');

// Ruta pública de inicio de sesión

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Iniciar sesión y obtener token JWT
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login exitoso con token JWT
 *       401:
 *         description: Credenciales incorrectas
 */
router.post('/login', validarLogin, userController.loginUsuario);

// Rutas protegidas (requieren token JWT + validación de entrada)

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Registrar un nuevo usuario (Requiere autenticación)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userName, fullName, email, password, birthDate]
 *             properties:
 *               userName:
 *                 type: string
 *               fullName:
 *                 type: string
 *               description:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               birthDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Usuario registrado correctamente
 *       400:
 *         description: Error de validación
 */
router.post('/', verificarToken, validarRegistroUsuario, userController.crearUsuario);
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Obtener todos los usuarios activos
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 */
router.get('/', verificarToken, userController.obtenerUsuarios);
/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Obtener un usuario por su ID
 *     tags: [Users]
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
 *         description: Datos del usuario
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/:id', verificarToken, validarMongoId, userController.obtenerUsuarioPorId);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Actualizar un usuario por ID
 *     tags: [Users]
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
 *         description: Usuario modificado
 */
router.put('/:id', verificarToken, validarMongoId, userController.updateUsuario);
/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Borrado lógico de un usuario por ID
 *     tags: [Users]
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
 *         description: Usuario eliminado lógicamente
 */
router.delete('/:id', verificarToken, validarMongoId, userController.delUsuario);

module.exports = router;
