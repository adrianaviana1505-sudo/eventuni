const express = require('express');
const espacoController = require('../controllers/espacoController');

const router = express.Router();

router.get('/', espacoController.index);
router.post('/', espacoController.store);

module.exports = router;
