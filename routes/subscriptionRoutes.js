const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');
const { verificarToken } = require('../utils/age');
const { validarSuscripcion } = require('../utils/validators');

router.get('/count/:userId', subscriptionController.cntSuscriptores);

router.post('/', verificarToken, validarSuscripcion, subscriptionController.suscribirse);
router.get('/subscribers', verificarToken, subscriptionController.obtSuscriptores);
router.get('/subscriptions', verificarToken, subscriptionController.obSuscripciones);
router.delete('/:subscribedTo', verificarToken, subscriptionController.unsubscribe);

module.exports = router;
