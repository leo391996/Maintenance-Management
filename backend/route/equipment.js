const express = require('express');
const router = express.Router();
const userController = require('../controller/equipment');

router.post('/equipment', userController.EquipmentDetailspost);
router.get('/equipment', userController.EquipmentDetailsget);
router.put('/equipmentupdate/:id',userController.EquipmentDetailsupdate);
router.delete('/equipmentdelete/:id',userController.EquipmentDetailsdelete)
router.get('/manual/:modelno', userController.getManualByModelNo);



module.exports = router;