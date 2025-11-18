const express = require('express');
const router = express.Router();
const userController = require('../controller/supplier');

router.post('/supplier', userController.SupplierDetailspost);
router.get('/supplier', userController.SupplierDetailsget);
router.put('/supplierupdate/:id',userController.SupplierDetailsupdate);
router.delete('/supplierdelete/:id',userController.SupplierDetailsdelete)

module.exports = router;