const express = require('express');
const reservaController = require('../controllers/reservaController');

const router = express.Router();

router.get('/', reservaController.index);
router.post('/', reservaController.store);
router.patch('/:id/status', reservaController.updateStatus);
router.delete('/:id', reservaController.destroy);

module.exports = router;
