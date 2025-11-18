const express = require('express');
const router = express.Router();
const sparepartController = require('../controller/spareparts');

router.post('/spareparts', sparepartController.createSparepart);
router.get('/spareparts', sparepartController.getSpareparts);
router.put('/sparepartsupdate/:id', sparepartController.updateSparepart);
router.delete('/sparepartsdelete/:id', sparepartController.deleteSparepart);

module.exports = router;