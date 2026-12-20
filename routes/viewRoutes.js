const express = require('express');
const router = express.Router();
const viewCtrl = require('../controllers/viewController');

router.post('/', viewCtrl.crearVisualizacion);
router.get('/', viewCtrl.obtenerVisualizaciones);

module.exports = router;
