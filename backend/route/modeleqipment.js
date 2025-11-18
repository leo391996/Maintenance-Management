const express = require('express');
const router = express.Router();
const {
Equipmentcreate,Equipmentget, Equipmentupdate, Equipmentdelete
} = require('../controller/modelequipmentcontroller');

router.post('/modelequipmentpost', Equipmentcreate);
router.get('/modelequipmentget',Equipmentget);
router.put('/modelequipmentupdate/:id',Equipmentupdate);
router.delete('/modelequipmentdelete/:id',Equipmentdelete);

module.exports = router;