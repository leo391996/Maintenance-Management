const express = require('express');
const router = express.Router();
const {
getWorkOrders, updateWorkOrder, deleteWorkOrder,createWorkOrder
} = require('../controller/modelworkorder');

router.post('/ProductworkOrderpost', createWorkOrder);
router.get('/ProductworkOrderget',getWorkOrders);
router.put('/ProductworkOrderupdate/:id',updateWorkOrder);
router.delete('//ProductworkOrderdelete/:id',deleteWorkOrder);

module.exports = router;